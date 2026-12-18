import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
  createParamDecorator,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { timingSafeEqual } from "crypto";

export interface AuthUser {
  id: string;
  email: string;
  type: string;
  isServiceToken?: boolean;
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

    try {
      const payload = await this.jwtService.verifyAsync(token, {
        secret: this.configService.get<string>("JWT_SECRET") || "dev-secret",
      });
      req.user = {
        id: payload.sub || payload.id,
        email: payload.email || "",
        type: payload.type || "learner",
      } satisfies AuthUser;
      return true;
    } catch {
      throw new UnauthorizedException("Invalid or expired token");
    }
  }
}

@Injectable()
export class OptionalJwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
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
        secret: this.configService.get<string>("JWT_SECRET") || "dev-secret",
      });
      req.user = {
        id: payload.sub || payload.id,
        email: payload.email || "",
        type: payload.type || "learner",
      } satisfies AuthUser;
    } catch {
      // Optional guard ignores invalid tokens
    }
    return true;
  }
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUser => {
    const req = ctx.switchToHttp().getRequest();
    return req.user;
  },
);
