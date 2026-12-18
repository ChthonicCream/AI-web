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
import { randomBytes } from "crypto";
import { PrismaService } from "../../prisma/prisma.service";
import { sanitizeUser } from "../../common/mappers";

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
        secret: this.configService.get<string>("JWT_SECRET") || "dev-secret",
        expiresIn: (this.configService.get<string>("JWT_EXPIRES_IN") || "7d") as any,
      },
    );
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
        email = info.email || "";
        fullName = info.name || "";
        avatarUrl = info.picture || "";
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
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      return { ok: true, message: "If the email exists, a reset code was issued." };
    }
    const token = randomBytes(20).toString("hex");
    await this.prisma.user.update({
      where: { id: user.id },
      data: { resetPasswordToken: token },
    });
    return { ok: true, resetToken: token };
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
    if (!user) throw new BadRequestException("Invalid reset token");

    const passwordHash = await bcrypt.hash(body.password, 10);
    await this.prisma.user.update({
      where: { id: user.id },
      data: { passwordHash, resetPasswordToken: null },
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
