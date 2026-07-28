import crypto from "node:crypto";
import type { Request, Response } from "express";

const COOKIE_NAME = "yastar_owner_session";
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

function getSigningSecret(): string {
  return process.env.SESSION_SECRET || "development_default_session_secret_change_me_in_prod";
}

function sign(payload: string): string {
  const hmac = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${hmac}`;
}

function verify(token: string): string | null {
  const separatorIndex = token.lastIndexOf(".");
  if (separatorIndex === -1) return null;
  const payload = token.slice(0, separatorIndex);
  const signature = token.slice(separatorIndex + 1);
  const expectedSignature = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("hex");
  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expectedSignature);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  const parts = payload.split(":");
  const expiresAt = Number(parts[2]);
  if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) return null;
  return payload;
}

export function issueOwnerSession(res: Response, accountId: number, req?: Request): string {
  const expiresAt = Date.now() + MAX_AGE_MS;
  const token = sign(`owner:${accountId}:${expiresAt}`);
  const isHttps = req
    ? req.secure || req.headers["x-forwarded-proto"] === "https" || process.env.NODE_ENV === "production"
    : true;
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: isHttps ? "none" : "lax",
    secure: isHttps,
    maxAge: MAX_AGE_MS,
    path: "/",
  });
  return token;
}

export function clearOwnerSession(res: Response, req?: Request): void {
  const isHttps = req
    ? req.secure || req.headers["x-forwarded-proto"] === "https" || process.env.NODE_ENV === "production"
    : true;
  res.clearCookie(COOKIE_NAME, {
    path: "/",
    sameSite: isHttps ? "none" : "lax",
    secure: isHttps,
  });
}

function extractOwnerToken(req: Request): string | undefined {
  if (req.cookies?.[COOKIE_NAME]) {
    return req.cookies[COOKIE_NAME];
  }
  const customHeader = req.headers["x-owner-token"];
  if (typeof customHeader === "string" && customHeader) {
    return customHeader;
  }
  const authHeader = req.headers.authorization;
  if (typeof authHeader === "string" && authHeader.toLowerCase().startsWith("bearer ")) {
    return authHeader.slice(7).trim();
  }
  return undefined;
}

export function getOwnerAccountId(req: Request): number | null {
  const token = extractOwnerToken(req);
  if (typeof token !== "string") return null;
  const payload = verify(token);
  if (!payload) return null;
  const accountId = Number(payload.split(":")[1]);
  return Number.isFinite(accountId) && accountId > 0 ? accountId : null;
}
