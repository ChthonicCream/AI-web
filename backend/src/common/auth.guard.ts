import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
  UnauthorizedException,
  createParamDecorator,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Reflector } from "@nestjs/core";
import { JwtService } from "@nestjs/jwt";
import { timingSafeEqual } from "crypto";
import { PrismaService } from "../prisma/prisma.service";

export interface AuthUser {
  id: string;
  email: string;
  type: string;
  isServiceToken?: boolean;
}

export const ROLES_KEY = "roles";
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);

export function getJwtSecret(configService: ConfigService): string {
  const secret = configService.get<string>("JWT_SECRET")?.trim();
  if (secret) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET must be set in production");
  }
  return "dev-secret";
}

function safeTokenMatch(provided: string, expected: string): boolean {
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

function extractBearer(req: any): string | null {
  const auth = req.headers?.authorization || req.headers?.Authorization;
  if (typeof auth === "string" && auth.startsWith("Bearer ")) {
    return auth.slice(7).trim();
  }
  return null;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const token = extractBearer(req);
    if (!token) {
      throw new UnauthorizedException("Missing Authorization Bearer token");
    }

    const adminToken = this.configService.get<string>("ADMIN_API_TOKEN")?.trim();
    if (adminToken && safeTokenMatch(token, adminToken)) {
      req.user = {
        id: "system-admin",
        email: "system@ai-study-hub.local",
        type: "admin",
        isServiceToken: true,
      } satisfies AuthUser;
      return true;
    }

    let payload: any;
    try {
      payload = await this.jwtService.verifyAsync(token, {
        secret: getJwtSecret(this.configService),
      });
    } catch {
      throw new UnauthorizedException("Invalid or expired token");
    }

    const userId = payload.sub || payload.id;
    if (typeof payload.tv === "number") {
      const dbUser = await this.prisma.user.findUnique({
        where: { id: userId },
        select: { tokenVersion: true },
      });
      if (!dbUser || dbUser.tokenVersion !== payload.tv) {
        throw new UnauthorizedException("Session revoked");
      }
    }

    req.user = {
      id: userId,
      email: payload.email || "",
      type: payload.type || "learner",
    } satisfies AuthUser;
    return true;
  }
}

@Injectable()
export class OptionalJwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const token = extractBearer(req);
    if (!token) return true;

    const adminToken = this.configService.get<string>("ADMIN_API_TOKEN")?.trim();
    if (adminToken && safeTokenMatch(token, adminToken)) {
      req.user = {
        id: "system-admin",
        email: "system@ai-study-hub.local",
        type: "admin",
        isServiceToken: true,
      } satisfies AuthUser;
      return true;
    }

    try {
      const payload = await this.jwtService.verifyAsync(token, {
        secret: getJwtSecret(this.configService),
      });
      const userId = payload.sub || payload.id;
      if (typeof payload.tv === "number") {
        const dbUser = await this.prisma.user.findUnique({
          where: { id: userId },
          select: { tokenVersion: true },
        });
        if (!dbUser || dbUser.tokenVersion !== payload.tv) {
          return true;
        }
      }
      req.user = {
        id: userId,
        email: payload.email || "",
        type: payload.type || "learner",
      } satisfies AuthUser;
    } catch {
      // Optional guard ignores invalid tokens
    }
    return true;
  }
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }
    const req = context.switchToHttp().getRequest();
    const user: AuthUser | undefined = req.user;
    if (!user) {
      throw new UnauthorizedException("Authentication required");
    }
    if (user.isServiceToken || requiredRoles.includes(user.type)) {
      return true;
    }
    throw new ForbiddenException("Insufficient permissions");
  }
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUser => {
    const req = ctx.switchToHttp().getRequest();
    return req.user;
  },
);
