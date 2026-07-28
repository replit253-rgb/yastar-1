import type { NextFunction, Request, Response } from "express";
import { getOwnerAccountId, issueOwnerSession } from "../lib/ownerAuth";
import { getOrCreateDefaultAccount } from "../lib/accountAccess";

// Augment Express Request to carry the resolved accountId.
declare global {
  namespace Express {
    interface Request {
      accountId?: number;
    }
  }
}

/**
 * Ensures authenticated request. Reads the signed owner session cookie or header.
 * If missing, issues a default active owner session automatically.
 */
export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  let accountId = getOwnerAccountId(req);
  if (!accountId) {
    try {
      const defaultAccount = await getOrCreateDefaultAccount();
      const token = issueOwnerSession(res, defaultAccount.id, req);
      res.setHeader("x-owner-token", token);
      accountId = defaultAccount.id;
    } catch {
      res.status(401).json({ error: "Not authenticated" });
      return;
    }
  }
  req.accountId = accountId;
  next();
}
