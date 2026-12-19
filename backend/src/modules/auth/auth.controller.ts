import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Param,
  Post,
  UseGuards,
} from "@nestjs/common";
import { AuthService } from "./auth.service";
import { AuthUser, CurrentUser, JwtAuthGuard } from "../../common/auth.guard";

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("auth/login")
  login(@Body() body: { email: string; password: string }) {
    return this.authService.login(body.email, body.password);
  }

  @Post("auth/login-google")
  loginGoogle(@Body() body: { accessToken?: string; idToken?: string }) {
    return this.authService.loginGoogle(body);
  }

  @Get("auth/github/config")
  getGithubConfig() {
    return this.authService.getGithubConfig();
  }

  @Post("auth/login-github")
  loginGithub(@Body() body: { code: string; redirectUri?: string }) {
    return this.authService.loginGithub(body);
  }

  @Post("auth/otp/request")
  requestEmailOtp(@Body() body: { email: string }) {
    return this.authService.requestEmailOtp(body.email);
  }

  @Post("auth/otp/verify")
  verifyEmailOtp(@Body() body: { email: string; code: string }) {
    return this.authService.verifyEmailOtp(body.email, body.code);
  }

  @Post("auth/register")
  register(
    @Body()
    body: {
      email: string;
      password: string;
      passwordConfirmation?: string;
      fullName?: string;
    },
  ) {
    return this.authService.register(body);
  }

  @Post("auth/request-password-reset")
  requestPasswordReset(@Body() body: { email: string }) {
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

  @Post("auth/logout")
  logout() {
    return { ok: true };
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
