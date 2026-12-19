import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcryptjs";
import { randomBytes, randomInt, timingSafeEqual } from "crypto";
import { PrismaService } from "../../prisma/prisma.service";
import { sanitizeUser } from "../../common/mappers";
import { getJwtSecret } from "../../common/auth.guard";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  private signToken(user: { id: string; email: string; type: string }): string {
    return this.jwtService.sign(
      { sub: user.id, email: user.email, type: user.type },
      {
        secret: getJwtSecret(this.configService),
        expiresIn: (this.configService.get<string>("JWT_EXPIRES_IN") || "7d") as any,
      },
    );
  }

  private async sendEmailViaResend(to: string, subject: string, html: string): Promise<boolean> {
    const apiKey = this.configService.get<string>("RESEND_API_KEY")?.trim();
    if (!apiKey) return false;
    const from =
      this.configService.get<string>("EMAIL_FROM")?.trim() ||
      "AI Study Hub <noreply@ai-hub.ap.vn>";
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({ from, to: [to], subject, html }),
      });
      return res.ok;
    } catch {
      return false;
    }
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
        "Reset your AI Study Hub password",
        `<p>Click the link below to reset your password (expires in 15 minutes):</p><p><a href="${resetLink}">${resetLink}</a></p>`,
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
