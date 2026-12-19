import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ForbiddenException, UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { ConfigService } from "@nestjs/config";
import { RolesGuard, getJwtSecret } from "../src/common/auth.guard";
import { generateCertificateCode } from "../src/modules/tracking/tracking.controller";

describe("Security Guards & Helpers", () => {
  it("RolesGuard allows matching role and blocks non-matching role", () => {
    const reflector = {
      getAllAndOverride: () => ["instructor", "admin"],
    } as unknown as Reflector;
    const guard = new RolesGuard(reflector);

    const makeCtx = (user: any) =>
      ({
        getHandler: () => ({}),
        getClass: () => ({}),
        switchToHttp: () => ({ getRequest: () => ({ user }) }),
      }) as any;

    assert.equal(guard.canActivate(makeCtx({ type: "instructor" })), true);
    assert.equal(guard.canActivate(makeCtx({ type: "admin" })), true);
    assert.equal(guard.canActivate(makeCtx({ type: "learner", isServiceToken: true })), true);
    assert.throws(() => guard.canActivate(makeCtx({ type: "learner" })), ForbiddenException);
    assert.throws(() => guard.canActivate(makeCtx(undefined)), UnauthorizedException);
  });

  it("getJwtSecret refuses missing secret in production", () => {
    const prev = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";
    try {
      const cfg = { get: () => "" } as unknown as ConfigService;
      assert.throws(() => getJwtSecret(cfg));
    } finally {
      process.env.NODE_ENV = prev;
    }
  });

  it("generateCertificateCode produces verifiable AISH-YYYY-HEX8 codes", () => {
    const code = generateCertificateCode(2026);
    assert.match(code, /^AISH-2026-[0-9A-F]{8}$/);
  });
});
