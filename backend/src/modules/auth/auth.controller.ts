import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Param,
  Post,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import { AuthService } from "./auth.service";
import {
  AuthUser,
  CurrentUser,
  JwtAuthGuard,
  OptionalJwtAuthGuard,
  Roles,
  RolesGuard,
} from "../../common/auth.guard";

function getClientIp(req: any): string {
  const cf = req?.headers?.["cf-connecting-ip"];
  if (typeof cf === "string" && cf) return cf;
  return req?.ip || "";
}

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get("auth/turnstile/config")
  getTurnstileConfig() {
    return this.authService.getTurnstileConfig();
  }

  @Post("auth/login")
  async login(
    @Body()
    body: {
      email: string;
      password: string;
      turnstileToken?: string;
      "cf-turnstile-response"?: string;
    },
    @Req() req: any,
    @Res({ passthrough: true }) res: any,
  ) {
    await this.authService.verifyTurnstile(
      body.turnstileToken || body["cf-turnstile-response"],
      ["login", "otp"],
      getClientIp(req),
    );
    const result = await this.authService.login(body.email, body.password);
    return this.authService.issueSession(result.user, res, req);
  }

  @Post("auth/login-google")
  async loginGoogle(
    @Body() body: { accessToken?: string; idToken?: string },
    @Req() req: any,
    @Res({ passthrough: true }) res: any,
  ) {
    const result = await this.authService.loginGoogle(body);
    return this.authService.issueSession(result.user, res, req);
  }

  @Get("auth/github/config")
  getGithubConfig() {
    return this.authService.getGithubConfig();
  }

  @Post("auth/login-github")
  async loginGithub(
    @Body() body: { code: string; redirectUri?: string },
    @Req() req: any,
    @Res({ passthrough: true }) res: any,
  ) {
    const result = await this.authService.loginGithub(body);
    return this.authService.issueSession(result.user, res, req);
  }

  @Post("auth/otp/request")
  async requestEmailOtp(
    @Body()
    body: {
      email: string;
      turnstileToken?: string;
      "cf-turnstile-response"?: string;
    },
    @Req() req: any,
  ) {
    await this.authService.verifyTurnstile(
      body.turnstileToken || body["cf-turnstile-response"],
      "otp",
      getClientIp(req),
    );
    return this.authService.requestEmailOtp(body.email);
  }

  @Post("auth/otp/verify")
  async verifyEmailOtp(
    @Body() body: { email: string; code: string },
    @Req() req: any,
    @Res({ passthrough: true }) res: any,
  ) {
    const result = await this.authService.verifyEmailOtp(body.email, body.code);
    return this.authService.issueSession(result.user, res, req);
  }

  @Post("auth/magic-link/request")
  async requestMagicLink(
    @Body()
    body: {
      email: string;
      turnstileToken?: string;
      "cf-turnstile-response"?: string;
    },
    @Req() req: any,
  ) {
    await this.authService.verifyTurnstile(
      body.turnstileToken || body["cf-turnstile-response"],
      ["magic-link", "otp"],
      getClientIp(req),
    );
    return this.authService.requestMagicLink(body.email);
  }

  @Post("auth/magic-link/verify")
  verifyMagicLink(
    @Body() body: { token: string },
    @Req() req: any,
    @Res({ passthrough: true }) res: any,
  ) {
    return this.authService.verifyMagicLink(body.token, res, req);
  }

  @Post("auth/refresh")
  refresh(@Req() req: any, @Res({ passthrough: true }) res: any) {
    return this.authService.refreshSession(req, res);
  }

  @Post("auth/register")
  async register(
    @Body()
    body: {
      email: string;
      password: string;
      passwordConfirmation?: string;
      fullName?: string;
      turnstileToken?: string;
      "cf-turnstile-response"?: string;
    },
    @Req() req: any,
    @Res({ passthrough: true }) res: any,
  ) {
    await this.authService.verifyTurnstile(
      body.turnstileToken || body["cf-turnstile-response"],
      "signup",
      getClientIp(req),
    );
    const result = await this.authService.register(body);
    return this.authService.issueSession(result.user, res, req);
  }

  @Post("auth/request-password-reset")
  async requestPasswordReset(
    @Body()
    body: {
      email: string;
      turnstileToken?: string;
      "cf-turnstile-response"?: string;
    },
    @Req() req: any,
  ) {
    await this.authService.verifyTurnstile(
      body.turnstileToken || body["cf-turnstile-response"],
      "forgot-password",
      getClientIp(req),
    );
    return this.authService.requestPasswordReset(body.email);
  }

  @Post("auth/verify-email")
  verifyEmail(@Body() body: { email: string; code: string }) {
    return this.authService.verifyEmail(body.email, body.code);
  }

  @Post("auth/send-verification")
  sendVerification(@Body() body: { email: string }) {
    return this.authService.sendVerification(body.email);
  }

  @Post("auth/confirm-reset-password")
  confirmResetPassword(
    @Body()
    body: {
      token: string;
      password: string;
      passwordConfirmation?: string;
    },
  ) {
    return this.authService.confirmResetPassword(body);
  }

  @UseGuards(JwtAuthGuard)
  @Post("auth/change-password")
  changePassword(
    @CurrentUser() user: AuthUser,
    @Body()
    body: {
      currentPassword: string;
      newPassword: string;
      newPasswordConfirmation?: string;
    },
  ) {
    return this.authService.changePassword(user.id, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin")
  @Post("auth/admin/set-password")
  adminSetPassword(@Body() body: { email: string; newPassword: string }) {
    return this.authService.setPasswordByAdmin(body?.email, body?.newPassword);
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Post("auth/logout")
  logout(
    @CurrentUser() user: AuthUser | undefined,
    @Req() req: any,
    @Res({ passthrough: true }) res: any,
  ) {
    return this.authService.logoutSession(user?.id, req, res);
  }

  @UseGuards(JwtAuthGuard)
  @Post("auth/logout-all")
  logoutAll(
    @CurrentUser() user: AuthUser,
    @Req() req: any,
    @Res({ passthrough: true }) res: any,
  ) {
    return this.authService.logoutAllSessions(user.id, req, res);
  }

  @UseGuards(JwtAuthGuard)
  @Get("users/me")
  me(@CurrentUser() user: AuthUser) {
    return this.authService.me(user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Post("users/upload-avatar")
  uploadAvatar(
    @CurrentUser() user: AuthUser,
    @Body() body: { avatarUrl: string; attachmentId?: string },
  ) {
    return this.authService.updateUser(user.id, { avatarUrl: body.avatarUrl });
  }

  @UseGuards(JwtAuthGuard)
  @Post("users/upload-cover-photo")
  uploadCoverPhoto(
    @CurrentUser() user: AuthUser,
    @Body() body: { coverPhotoUrl: string; attachmentId?: string },
  ) {
    return this.authService.updateUser(user.id, {
      coverPhotoUrl: body.coverPhotoUrl,
    });
  }

  @UseGuards(JwtAuthGuard)
  @Get("users/:id")
  getUserById(@CurrentUser() currentUser: AuthUser, @Param("id") id: string) {
    if (
      !currentUser.isServiceToken &&
      currentUser.type !== "admin" &&
      currentUser.id !== id
    ) {
      throw new ForbiddenException("Access denied");
    }
    return this.authService.getUserById(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post("users/:id")
  updateUser(
    @CurrentUser() currentUser: AuthUser,
    @Param("id") id: string,
    @Body() body: any,
  ) {
    if (
      !currentUser.isServiceToken &&
      currentUser.type !== "admin" &&
      currentUser.id !== id
    ) {
      throw new ForbiddenException("Access denied");
    }
    return this.authService.updateUser(id, body);
  }

  @Get("users/:userId/reviews")
  getUserReviews(@Param("userId") userId: string) {
    return this.authService.getUserReviews(userId);
  }
}
