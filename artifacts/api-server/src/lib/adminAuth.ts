import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";

const COOKIE_NAME = "yastar_admin_session";
const MAX_AGE_MS = 12 * 60 * 60 * 1000;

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

function verify(token: string): boolean {
  const separatorIndex = token.lastIndexOf(".");
  if (separatorIndex === -1) return false;

  const payload = token.slice(0, separatorIndex);
  const signature = token.slice(separatorIndex + 1);
  const expectedSignature = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("hex");

  const signatureBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expectedSignature);
  if (signatureBuffer.length !== expectedBuffer.length) return false;
  if (!crypto.timingSafeEqual(signatureBuffer, expectedBuffer)) return false;

  const expiresAt = Number(payload.split(":")[1]);
  return Number.isFinite(expiresAt) && expiresAt > Date.now();
}

export function issueAdminSession(res: Response, req?: Request): string {
  const expiresAt = Date.now() + MAX_AGE_MS;
  const token = sign(`admin:${expiresAt}`);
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

export function clearAdminSession(res: Response, req?: Request): void {
  const isHttps = req
    ? req.secure || req.headers["x-forwarded-proto"] === "https" || process.env.NODE_ENV === "production"
    : true;
  res.clearCookie(COOKIE_NAME, {
    path: "/",
    sameSite: isHttps ? "none" : "lax",
    secure: isHttps,
  });
}

function extractToken(req: Request): string | undefined {
  if (req.cookies?.[COOKIE_NAME]) {
    return req.cookies[COOKIE_NAME];
  }
  const customHeader = req.headers["x-admin-token"];
  if (typeof customHeader === "string" && customHeader) {
    return customHeader;
  }
  const authHeader = req.headers.authorization;
  if (typeof authHeader === "string" && authHeader.toLowerCase().startsWith("bearer ")) {
    return authHeader.slice(7).trim();
  }
  return undefined;
}

export function isAdminAuthenticated(req: Request): boolean {
  const token = extractToken(req);
  return typeof token === "string" && verify(token);
}

export function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  if (!isAdminAuthenticated(req)) {
    res.status(401).json({ error: "Not authenticated as admin" });
    return;
  }
  next();
}
