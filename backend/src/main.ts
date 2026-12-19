import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { NestExpressApplication } from "@nestjs/platform-express";
import helmet from "helmet";
import { join } from "path";
import { AppModule } from "./app.module";

const RATE_LIMITED_PATHS = new Set([
  "/auth/login",
  "/auth/register",
  "/auth/request-password-reset",
  "/auth/otp/request",
  "/auth/otp/verify",
  "/auth/magic-link/request",
  "/auth/magic-link/verify",
  "/auth/refresh",
]);
const WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS = 25;
const ipHits = new Map<string, number[]>();

function authRateLimiter(req: any, res: any, next: any) {
  if (req.method !== "POST" || !RATE_LIMITED_PATHS.has(req.path)) {
    return next();
  }
  const now = Date.now();
  const ip =
    (typeof req.headers["cf-connecting-ip"] === "string"
      ? req.headers["cf-connecting-ip"]
      : req.ip) || "unknown";
  const bucket = (ipHits.get(ip) || []).filter((ts) => now - ts < WINDOW_MS);
  if (bucket.length >= MAX_REQUESTS) {
    const retryAfterSec = Math.max(
      1,
      Math.ceil((WINDOW_MS - (now - bucket[0])) / 1000),
    );
    res.setHeader("Retry-After", String(retryAfterSec));
    return res.status(429).json({
      statusCode: 429,
      error: "Too Many Requests",
      message: "Too many authentication attempts. Please try again later.",
    });
  }
  bucket.push(now);
  ipHits.set(ip, bucket);
  return next();
}

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.set("trust proxy", 1);
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
    }),
  );
  app.use(authRateLimiter);

  const corsOrigins = (
    process.env.CORS_ORIGINS ||
    "http://localhost:3000,https://ai-web-eight-swart.vercel.app,https://ai-hub.ap.vn"
  )
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);

  app.enableCors({
    origin: corsOrigins.length > 0 ? corsOrigins : true,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: false,
      transform: true,
    }),
  );

  app.useStaticAssets(join(process.cwd(), "uploads"), {
    prefix: "/uploads/",
  });

  const port = Number(process.env.PORT || 3002);
  await app.listen(port, "0.0.0.0");
  console.log(`AI Study Hub NestJS backend listening on port ${port}`);
}

bootstrap();
