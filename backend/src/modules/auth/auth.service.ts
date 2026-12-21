import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  OnModuleInit,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcryptjs";
import { createHash, randomBytes, randomInt, timingSafeEqual } from "crypto";
import { PrismaService } from "../../prisma/prisma.service";
import { sanitizeUser } from "../../common/mappers";
import { getJwtSecret } from "../../common/auth.guard";

export const REFRESH_COOKIE_NAME = "aish_refresh";
const REFRESH_TTL_MS = 30 * 24 * 60 * 60 * 1000;

function hashSecretToken(raw: string): string {
  return createHash("sha256").update(raw).digest("hex");
}

function parseCookieHeader(header: string | undefined, name: string): string | null {
  if (!header) return null;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    if (k === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return null;
}

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async onModuleInit() {
    const migrations: Array<[string, string]> = [
      ["admin@ai-study-hub.local", "admin@ai-hub.ap.vn"],
      ["student@ai-study-hub.local", "student@ai-hub.ap.vn"],
    ];
    for (const [oldEmail, newEmail] of migrations) {
      const [oldUser, newUser] = await Promise.all([
        this.prisma.user.findUnique({ where: { email: oldEmail } }),
        this.prisma.user.findUnique({ where: { email: newEmail } }),
      ]);
      if (oldUser && !newUser) {
        await this.prisma.user.update({
          where: { id: oldUser.id },
          data: { email: newEmail },
        });
      }
    }
  }

  private signToken(user: {
    id: string;
    email: string;
    type: string;
    tokenVersion?: number;
  }): string {
    return this.jwtService.sign(
      {
        sub: user.id,
        email: user.email,
        type: user.type,
        tv: user.tokenVersion ?? 0,
      },
      {
        secret: getJwtSecret(this.configService),
        expiresIn: (this.configService.get<string>("JWT_EXPIRES_IN") || "7d") as any,
      },
    );
  }

  private buildRefreshCookie(
    rawToken: string,
    maxAgeSec: number,
    req?: any,
  ): string {
    const parts = [
      `${REFRESH_COOKIE_NAME}=${encodeURIComponent(rawToken)}`,
      "HttpOnly",
      "Path=/",
      `Max-Age=${maxAgeSec}`,
      "SameSite=Lax",
    ];
    const host = String(req?.hostname || req?.headers?.host || "").toLowerCase();
    const isHttps =
      Boolean(req?.secure) ||
      String(req?.headers?.["x-forwarded-proto"] || "").includes("https") ||
      host.includes("ai-hub.ap.vn");
    if (isHttps) parts.push("Secure");
    if (host.endsWith("ai-hub.ap.vn")) parts.push("Domain=.ai-hub.ap.vn");
    return parts.join("; ");
  }

  async issueSession(user: any, res?: any, req?: any) {
    let tokenVersion = user?.tokenVersion;
    if (typeof tokenVersion !== "number" && user?.id) {
      const dbUser = await this.prisma.user.findUnique({
        where: { id: user.id },
        select: { tokenVersion: true },
      });
      tokenVersion = dbUser?.tokenVersion ?? 0;
    }
    if (res && typeof res.setHeader === "function") {
      const rawRefresh = randomBytes(32).toString("hex");
      await this.prisma.refreshToken.create({
        data: {
          userId: user.id,
          tokenHash: hashSecretToken(rawRefresh),
          expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
        },
      });
      res.setHeader(
        "Set-Cookie",
        this.buildRefreshCookie(rawRefresh, Math.floor(REFRESH_TTL_MS / 1000), req),
      );
    }
    return {
      user: sanitizeUser(user),
      accessToken: this.signToken({
        id: user.id,
        email: user.email,
        type: user.type,
        tokenVersion: tokenVersion ?? 0,
      }),
    };
  }

  async refreshSession(req: any, res?: any) {
    const raw = parseCookieHeader(req?.headers?.cookie, REFRESH_COOKIE_NAME);
    if (!raw) {
      throw new UnauthorizedException("Missing refresh token");
    }
    const tokenHash = hashSecretToken(raw);
    const existing = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });
    if (
      !existing ||
      existing.revokedAt ||
      existing.expiresAt < new Date() ||
      !existing.user ||
      existing.user.deletedAt
    ) {
      if (res && typeof res.setHeader === "function") {
        res.setHeader("Set-Cookie", this.buildRefreshCookie("", 0, req));
      }
      throw new UnauthorizedException("Invalid or expired refresh token");
    }
    await this.prisma.refreshToken.update({
      where: { id: existing.id },
      data: { revokedAt: new Date() },
    });
    return this.issueSession(existing.user, res, req);
  }

  async logoutSession(userId: string | undefined, req: any, res?: any) {
    const raw = parseCookieHeader(req?.headers?.cookie, REFRESH_COOKIE_NAME);
    if (raw) {
      await this.prisma.refreshToken.updateMany({
        where: { tokenHash: hashSecretToken(raw), revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
    if (userId && userId !== "system-admin") {
      await this.prisma.user.update({
        where: { id: userId },
        data: { tokenVersion: { increment: 1 } },
      }).catch(() => {});
    }
    if (res && typeof res.setHeader === "function") {
      res.setHeader("Set-Cookie", this.buildRefreshCookie("", 0, req));
    }
    return { ok: true };
  }

  async logoutAllSessions(userId: string, req: any, res?: any) {
    if (userId && userId !== "system-admin") {
      await Promise.all([
        this.prisma.refreshToken.updateMany({
          where: { userId, revokedAt: null },
          data: { revokedAt: new Date() },
        }),
        this.prisma.user.update({
          where: { id: userId },
          data: { tokenVersion: { increment: 1 } },
        }),
      ]);
    }
    if (res && typeof res.setHeader === "function") {
      res.setHeader("Set-Cookie", this.buildRefreshCookie("", 0, req));
    }
    return { ok: true };
  }

  getTurnstileConfig() {
    const siteKey = this.configService.get<string>("TURNSTILE_SITE_KEY")?.trim() || "";
    const secret =
      this.configService.get<string>("TURNSTILE_SECRET")?.trim() ||
      this.configService.get<string>("TURNSTILE_SECRET_KEY")?.trim() ||
      "";
    const enabled = Boolean(siteKey && secret);
    return { enabled, siteKey: enabled ? siteKey : "" };
  }

  async verifyTurnstile(
    token: string | undefined,
    expectedAction: string | string[],
    clientIp?: string,
  ): Promise<void> {
    const { enabled } = this.getTurnstileConfig();
    if (!enabled) return;

    const secret =
      this.configService.get<string>("TURNSTILE_SECRET")?.trim() ||
      this.configService.get<string>("TURNSTILE_SECRET_KEY")?.trim() ||
      "";
    const configuredHosts = (this.configService.get<string>("TURNSTILE_HOSTNAMES") || "")
      .split(",")
      .map((h) => h.trim().toLowerCase())
      .filter(Boolean);
    if (configuredHosts.length === 0) {
      const publicWeb =
        this.configService.get<string>("PUBLIC_WEB_URL") || "https://ai-hub.ap.vn";
      try {
        configuredHosts.push(new URL(publicWeb).hostname.toLowerCase());
      } catch {
        configuredHosts.push("ai-hub.ap.vn");
      }
    }
    const expectedHostnames = new Set(configuredHosts);
    const allowedActions = Array.isArray(expectedAction)
      ? expectedAction
      : [expectedAction];

    if (typeof token !== "string" || token.length === 0 || token.length > 2048) {
      throw new ForbiddenException("Bot verification required");
    }

    let result: any;
    try {
      const r = await fetch(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          signal: AbortSignal.timeout(10_000),
          body: new URLSearchParams({
            secret,
            response: token,
            ...(clientIp ? { remoteip: clientIp } : {}),
          }),
        },
      );
      if (!r.ok) throw new Error(`siteverify ${r.status}`);
      result = await r.json();
    } catch {
      throw new ForbiddenException("Bot verification failed");
    }

    const returnedHost = String(result?.hostname || "").toLowerCase();
    if (
      !result?.success ||
      !allowedActions.includes(result.action) ||
      !expectedHostnames.has(returnedHost)
    ) {
      throw new ForbiddenException("Bot verification failed");
    }
  }

  async requestMagicLink(rawEmail: string) {
    const email = String(rawEmail || "").trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new BadRequestException("Valid email is required");
    }

    const rawToken = randomBytes(24).toString("hex");
    const tokenHash = hashSecretToken(rawToken);
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    let user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      const baseUsername = email.split("@")[0].replace(/[^a-zA-Z0-9_]/g, "");
      user = await this.prisma.user.create({
        data: {
          email,
          username: `${baseUsername}_${Date.now().toString().slice(-4)}`,
          fullName: email.split("@")[0],
          magicLinkToken: tokenHash,
          magicLinkExpiresAt: expiresAt,
          isEmailVerified: false,
          type: "learner",
        },
      });
    } else {
      await this.prisma.user.update({
        where: { id: user.id },
        data: { magicLinkToken: tokenHash, magicLinkExpiresAt: expiresAt },
      });
    }

    const siteUrl = (
      this.configService.get<string>("PUBLIC_WEB_URL") || "https://ai-hub.ap.vn"
    ).replace(/\/$/, "");
    const link = `${siteUrl}/magic-link?token=${encodeURIComponent(rawToken)}`;
    const emailSent = await this.sendEmailViaResend(
      email,
      "Sign in to AI Study Hub / Đăng nhập nhanh AI Study Hub",
      `<div style="font-family:sans-serif;max-width:520px;margin:auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;">
        <h2 style="color:#0f172a;margin-top:0;">AI Study Hub Magic Link</h2>
        <p style="color:#334155;">Click below to sign in (expires in 15 minutes) / Nhấn nút bên dưới để đăng nhập (hết hạn sau 15 phút):</p>
        <p style="margin:24px 0;"><a href="${link}" style="background:#0284c7;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:700;">Sign In Now / Đăng nhập ngay</a></p>
        <p style="color:#64748b;font-size:13px;">If you did not request this link, you can safely ignore this email. / Nếu bạn không yêu cầu liên kết này, vui lòng bỏ qua email này.</p>
      </div>`,
      `magic-link-${tokenHash.slice(0, 16)}`,
    );

    return {
      ok: true,
      emailSent,
      message: emailSent
        ? "Magic sign-in link sent to your email."
        : "Email delivery provider is not configured on the server yet.",
    };
  }

  async verifyMagicLink(rawToken: string, res?: any, req?: any) {
    const token = String(rawToken || "").trim();
    if (!token) {
      throw new BadRequestException("Missing magic link token");
    }
    const tokenHash = hashSecretToken(token);
    const user = await this.prisma.user.findFirst({
      where: { magicLinkToken: tokenHash },
    });
    if (!user || !user.magicLinkExpiresAt || user.magicLinkExpiresAt < new Date()) {
      throw new UnauthorizedException("Invalid or expired magic link");
    }
    const updated = await this.prisma.user.update({
      where: { id: user.id },
      data: {
        magicLinkToken: null,
        magicLinkExpiresAt: null,
        isEmailVerified: true,
      },
    });
    return this.issueSession(updated, res, req);
  }

  private async sendEmailViaResend(
    to: string,
    subject: string,
    html: string,
    idempotencyKey?: string,
  ): Promise<boolean> {
    const apiKey = this.configService.get<string>("RESEND_API_KEY")?.trim();
    if (!apiKey) return false;
    const from =
      this.configService.get<string>("EMAIL_FROM")?.trim() ||
      "AI Study Hub <contact@ai-hub.ap.vn>";
    const replyTo =
      this.configService.get<string>("REPLY_TO_EMAIL")?.trim() ||
      "contact@ai-hub.ap.vn";
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    };
    if (idempotencyKey) {
      headers["Idempotency-Key"] = idempotencyKey;
    }

    const delays = [500, 1500];
    for (let attempt = 0; attempt <= delays.length; attempt++) {
      try {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers,
          body: JSON.stringify({
            from,
            to: [to],
            subject,
            html,
            reply_to: replyTo,
          }),
        });
        if (res.ok) return true;
        const retryable = res.status === 429 || res.status >= 500;
        if (!retryable || attempt === delays.length) return false;
        const retryAfterSec = Number(res.headers.get("retry-after") || "0");
        const waitMs =
          retryAfterSec > 0
            ? Math.min(retryAfterSec * 1000, 5000)
            : delays[attempt];
        await new Promise((r) => setTimeout(r, waitMs));
      } catch {
        if (attempt === delays.length) return false;
        await new Promise((r) => setTimeout(r, delays[attempt]));
      }
    }
    return false;
  }

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || !user.passwordHash) {
      throw new UnauthorizedException("Invalid email or password");
    }
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      throw new UnauthorizedException("Invalid email or password");
    }
    return {
      user: sanitizeUser(user),
      accessToken: this.signToken(user),
    };
  }

  async loginGoogle(body: { accessToken?: string; idToken?: string }) {
    let email = "";
    let fullName = "";
    let avatarUrl = "";

    if (body.idToken) {
      const res = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(body.idToken)}`,
      );
      if (res.ok) {
        const info = (await res.json()) as any;
        const expectedAud = this.configService.get<string>("GOOGLE_CLIENT_ID")?.trim();
        const audOk = !expectedAud || info.aud === expectedAud;
        const verifiedOk =
          info.email_verified === true || info.email_verified === "true";
        if (audOk && verifiedOk) {
          email = info.email || "";
          fullName = info.name || "";
          avatarUrl = info.picture || "";
        }
      }
    }

    if (!email && body.accessToken) {
      const res = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
        headers: { Authorization: `Bearer ${body.accessToken}` },
      });
      if (res.ok) {
        const info = (await res.json()) as any;
        email = info.email || "";
        fullName = info.name || "";
        avatarUrl = info.picture || "";
      }
    }

    if (!email) {
      throw new UnauthorizedException("Could not verify Google credentials");
    }

    let user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      const baseUsername = email.split("@")[0].replace(/[^a-zA-Z0-9_]/g, "");
      user = await this.prisma.user.create({
        data: {
          email,
          username: `${baseUsername}_${Date.now().toString().slice(-4)}`,
          fullName: fullName || email.split("@")[0],
          avatarUrl,
          isEmailVerified: true,
          type: "learner",
        },
      });
    }

    return {
      user: sanitizeUser(user),
      accessToken: this.signToken(user),
    };
  }

  getGithubConfig() {
    const clientId = this.configService.get<string>("GITHUB_CLIENT_ID")?.trim() || "";
    const clientSecret = this.configService.get<string>("GITHUB_CLIENT_SECRET")?.trim() || "";
    return {
      enabled: Boolean(clientId && clientSecret),
      clientId: clientId && clientSecret ? clientId : "",
    };
  }

  async loginGithub(body: { code: string; redirectUri?: string }) {
    const clientId = this.configService.get<string>("GITHUB_CLIENT_ID")?.trim();
    const clientSecret = this.configService.get<string>("GITHUB_CLIENT_SECRET")?.trim();
    if (!clientId || !clientSecret) {
      throw new BadRequestException("GitHub OAuth is not configured on this server");
    }
    if (!body?.code) {
      throw new BadRequestException("Missing GitHub authorization code");
    }

    const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code: body.code,
        ...(body.redirectUri ? { redirect_uri: body.redirectUri } : {}),
      }),
    });
    const tokenData = (await tokenRes.json()) as any;
    const ghAccessToken = tokenData?.access_token;
    if (!ghAccessToken) {
      throw new UnauthorizedException("Could not exchange GitHub authorization code");
    }

    const [userRes, emailsRes] = await Promise.all([
      fetch("https://api.github.com/user", {
        headers: {
          Authorization: `Bearer ${ghAccessToken}`,
          Accept: "application/vnd.github+json",
          "User-Agent": "AI-Study-Hub",
        },
      }),
      fetch("https://api.github.com/user/emails", {
        headers: {
          Authorization: `Bearer ${ghAccessToken}`,
          Accept: "application/vnd.github+json",
          "User-Agent": "AI-Study-Hub",
        },
      }),
    ]);

    const ghUser = (await userRes.json()) as any;
    const ghEmails = emailsRes.ok ? ((await emailsRes.json()) as any[]) : [];
    const primaryVerified =
      ghEmails.find((e) => e.primary && e.verified) ||
      ghEmails.find((e) => e.verified);
    const email = primaryVerified?.email || ghUser?.email || "";
    if (!email) {
      throw new UnauthorizedException("GitHub account has no verified email");
    }

    const githubId = String(ghUser.id);
    let user = await this.prisma.user.findFirst({
      where: { OR: [{ githubId }, { email }] },
    });

    if (!user) {
      const baseUsername = (ghUser.login || email.split("@")[0]).replace(
        /[^a-zA-Z0-9_]/g,
        "",
      );
      user = await this.prisma.user.create({
        data: {
          email,
          githubId,
          username: `${baseUsername}_${Date.now().toString().slice(-4)}`,
          fullName: ghUser.name || ghUser.login || email.split("@")[0],
          avatarUrl: ghUser.avatar_url || "",
          isEmailVerified: true,
          type: "learner",
        },
      });
    } else if (!user.githubId) {
      user = await this.prisma.user.update({
        where: { id: user.id },
        data: { githubId, isEmailVerified: true },
      });
    }

    return {
      user: sanitizeUser(user),
      accessToken: this.signToken(user),
    };
  }

  async requestEmailOtp(rawEmail: string) {
    const email = String(rawEmail || "").trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new BadRequestException("Valid email is required");
    }

    const code = randomInt(100000, 1000000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    let user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      const baseUsername = email.split("@")[0].replace(/[^a-zA-Z0-9_]/g, "");
      user = await this.prisma.user.create({
        data: {
          email,
          username: `${baseUsername}_${Date.now().toString().slice(-4)}`,
          fullName: email.split("@")[0],
          emailOtpCode: code,
          emailOtpExpiresAt: expiresAt,
          isEmailVerified: false,
          type: "learner",
        },
      });
    } else {
      await this.prisma.user.update({
        where: { id: user.id },
        data: { emailOtpCode: code, emailOtpExpiresAt: expiresAt },
      });
    }

    const emailSent = await this.sendEmailViaResend(
      email,
      "Your AI Study Hub Sign-In Code / Mã đăng nhập AI Study Hub",
      `<div style="font-family:sans-serif;max-width:480px;margin:auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;">
        <h2 style="color:#0f172a;">AI Study Hub Sign-In Code</h2>
        <p style="color:#334155;">Use this 6-digit code to sign in (expires in 10 minutes):</p>
        <div style="font-size:32px;font-weight:700;letter-spacing:6px;color:#0284c7;padding:12px 0;">${code}</div>
        <p style="color:#64748b;font-size:13px;">Nếu bạn không yêu cầu mã này, vui lòng bỏ qua email này.</p>
      </div>`,
      `otp-${user.id}-${code}`,
    );

    return {
      ok: true,
      emailSent,
      message: emailSent
        ? "Verification code sent to your email."
        : "Email delivery provider is not configured on the server yet.",
    };
  }

  async verifyEmailOtp(rawEmail: string, rawCode: string) {
    const email = String(rawEmail || "").trim().toLowerCase();
    const code = String(rawCode || "").trim();
    if (!email || !/^\d{6}$/.test(code)) {
      throw new BadRequestException("Valid email and 6-digit code are required");
    }

    const user = await this.prisma.user.findUnique({ where: { email } });
    if (
      !user ||
      !user.emailOtpCode ||
      !user.emailOtpExpiresAt ||
      user.emailOtpExpiresAt < new Date()
    ) {
      throw new UnauthorizedException("Invalid or expired verification code");
    }

    const a = Buffer.from(code);
    const b = Buffer.from(user.emailOtpCode);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      throw new UnauthorizedException("Invalid or expired verification code");
    }

    const updated = await this.prisma.user.update({
      where: { id: user.id },
      data: {
        emailOtpCode: null,
        emailOtpExpiresAt: null,
        isEmailVerified: true,
      },
    });

    return {
      user: sanitizeUser(updated),
      accessToken: this.signToken(updated),
    };
  }

  async register(body: {
    email: string;
    password: string;
    passwordConfirmation?: string;
    fullName?: string;
  }) {
    if (
      body.passwordConfirmation !== undefined &&
      body.password !== body.passwordConfirmation
    ) {
      throw new BadRequestException("Password confirmation does not match");
    }
    const existing = await this.prisma.user.findUnique({
      where: { email: body.email },
    });
    if (existing) {
      throw new ConflictException("Email already registered");
    }

    const passwordHash = await bcrypt.hash(body.password, 10);
    const baseUsername = body.email.split("@")[0].replace(/[^a-zA-Z0-9_]/g, "");
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    const user = await this.prisma.user.create({
      data: {
        email: body.email,
        username: `${baseUsername}_${Date.now().toString().slice(-4)}`,
        passwordHash,
        fullName: body.fullName || body.email.split("@")[0],
        emailVerificationCode: code,
        isEmailVerified: true,
        type: "learner",
      },
    });

    const siteUrl = (
      this.configService.get<string>("PUBLIC_WEB_URL") || "https://ai-hub.ap.vn"
    ).replace(/\/$/, "");
    void this.sendEmailViaResend(
      user.email,
      "Welcome to AI Study Hub / Chào mừng đến với AI Study Hub",
      `<div style="font-family:'Segoe UI',Arial,sans-serif;max-width:560px;margin:auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;background:#ffffff;">
        <div style="background:linear-gradient(90deg,#19BFCE 0%,#6D5DF6 100%);padding:20px 24px;color:#ffffff;">
          <h1 style="margin:0;font-size:20px;">AI Study Hub</h1>
          <p style="margin:6px 0 0;font-size:13px;opacity:0.95;">Welcome aboard / Chào mừng bạn!</p>
        </div>
        <div style="padding:24px;color:#1e293b;line-height:1.6;">
          <p>Hi <strong>${user.fullName}</strong>,</p>
          <p>Your account is ready. Explore 21+ bilingual AI, Python, and LLM engineering courses with interactive quizzes and a browser-based Python Playground.</p>
          <p style="margin:24px 0;"><a href="${siteUrl}/course" style="background:#0284c7;color:#ffffff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:700;">Explore Courses / Khám phá khóa học</a></p>
          <p style="font-size:13px;color:#64748b;">Need help? Simply reply to this email (replies go to contact@ai-hub.ap.vn).</p>
        </div>
      </div>`,
      `welcome-${user.id}`,
    ).catch(() => {});

    return {
      user: sanitizeUser(user),
      accessToken: this.signToken(user),
    };
  }

  async requestPasswordReset(email: string) {
    const normalized = String(email || "").trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email: normalized } });
    if (user) {
      const token = randomBytes(24).toString("hex");
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
      await this.prisma.user.update({
        where: { id: user.id },
        data: { resetPasswordToken: token, resetPasswordExpiresAt: expiresAt },
      });
      const siteUrl = (
        this.configService.get<string>("PUBLIC_WEB_URL") ||
        "https://ai-hub.ap.vn"
      ).replace(/\/$/, "");
      const resetLink = `${siteUrl}/reset-password?token=${encodeURIComponent(token)}`;
      await this.sendEmailViaResend(
        normalized,
        "Reset your AI Study Hub password / Đặt lại mật khẩu",
        `<div style="font-family:'Segoe UI',Arial,sans-serif;max-width:560px;margin:auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;background:#ffffff;">
          <div style="background:linear-gradient(90deg,#19BFCE 0%,#6D5DF6 100%);padding:20px 24px;color:#ffffff;">
            <h1 style="margin:0;font-size:20px;">Password Recovery / Đặt lại mật khẩu</h1>
          </div>
          <div style="padding:24px;color:#1e293b;line-height:1.6;">
            <p>Click the button below to reset your AI Study Hub password. This link expires in <strong>15 minutes</strong>.</p>
            <p style="margin:24px 0;"><a href="${resetLink}" style="background:#0284c7;color:#ffffff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:700;">Reset Password / Đặt lại mật khẩu</a></p>
            <p style="font-size:13px;color:#64748b;">Or copy this link: ${resetLink}</p>
            <p style="font-size:13px;color:#64748b;">If you did not request this, you can safely ignore this email. / Nếu bạn không yêu cầu đặt lại mật khẩu, hãy bỏ qua email này.</p>
          </div>
        </div>`,
        `pwd-reset-${token.slice(0, 16)}`,
      );
    }
    return {
      ok: true,
      message: "If the email exists, password reset instructions have been sent.",
    };
  }

  async verifyEmail(email: string, code: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw new NotFoundException("User not found");
    if (user.emailVerificationCode && user.emailVerificationCode !== code) {
      throw new BadRequestException("Invalid verification code");
    }
    const updated = await this.prisma.user.update({
      where: { id: user.id },
      data: { isEmailVerified: true, emailVerificationCode: null },
    });
    return {
      user: sanitizeUser(updated),
      accessToken: this.signToken(updated),
    };
  }

  async sendVerification(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw new NotFoundException("User not found");
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    await this.prisma.user.update({
      where: { id: user.id },
      data: { emailVerificationCode: code },
    });
    return { ok: true };
  }

  async confirmResetPassword(body: {
    token: string;
    password: string;
    passwordConfirmation?: string;
  }) {
    if (
      body.passwordConfirmation !== undefined &&
      body.password !== body.passwordConfirmation
    ) {
      throw new BadRequestException("Password confirmation does not match");
    }
    const user = await this.prisma.user.findFirst({
      where: { resetPasswordToken: body.token },
    });
    if (
      !user ||
      !user.resetPasswordExpiresAt ||
      user.resetPasswordExpiresAt < new Date()
    ) {
      throw new BadRequestException("Invalid or expired reset token");
    }

    const passwordHash = await bcrypt.hash(body.password, 10);
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        resetPasswordToken: null,
        resetPasswordExpiresAt: null,
      },
    });
    return { ok: true };
  }

  async changePassword(
    userId: string,
    body: {
      currentPassword: string;
      newPassword: string;
      newPasswordConfirmation?: string;
    },
  ) {
    if (
      body.newPasswordConfirmation !== undefined &&
      body.newPassword !== body.newPasswordConfirmation
    ) {
      throw new BadRequestException("Password confirmation does not match");
    }
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException("User not found");
    if (user.passwordHash) {
      const ok = await bcrypt.compare(body.currentPassword, user.passwordHash);
      if (!ok) throw new UnauthorizedException("Current password is incorrect");
    }
    const passwordHash = await bcrypt.hash(body.newPassword, 10);
    await this.prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });
    return { ok: true };
  }

  async setPasswordByAdmin(email: string, newPassword: string) {
    const normalizedEmail = String(email || "").trim().toLowerCase();
    if (!normalizedEmail) {
      throw new BadRequestException("Email is required");
    }
    if (!newPassword || newPassword.length < 10) {
      throw new BadRequestException(
        "New password must be at least 10 characters",
      );
    }
    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });
    if (!user) throw new NotFoundException("User not found");

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        tokenVersion: { increment: 1 },
        resetPasswordToken: null,
        resetPasswordExpiresAt: null,
      },
    });
    await this.prisma.refreshToken.deleteMany({
      where: { userId: user.id },
    });
    return { ok: true, email: user.email, sessionsRevoked: true };
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException("User not found");
    return sanitizeUser(user);
  }

  async getUserById(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException("User not found");
    return sanitizeUser(user);
  }

  async updateUser(id: string, body: any) {
    const allowed: Record<string, any> = {};
    for (const key of [
      "fullName",
      "firstName",
      "lastName",
      "username",
      "skill",
      "bio",
      "phoneNumber",
      "avatarUrl",
      "coverPhotoUrl",
      "dateOfBirth",
      "educationLevel",
      "interests",
      "gender",
      "expertise",
      "cvUrl",
    ]) {
      if (body[key] !== undefined) allowed[key] = body[key];
    }
    const updated = await this.prisma.user.update({
      where: { id },
      data: allowed,
    });
    return sanitizeUser(updated);
  }

  async getUserReviews(userId: string) {
    const data = await this.prisma.review.findMany({
      where: { userId, deletedAt: null },
      include: { course: true },
      orderBy: { createdAt: "desc" },
    });
    return { data };
  }
}
