import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, accountsTable } from "@workspace/db";
import {
  issueOwnerSession,
  clearOwnerSession,
  getOwnerAccountId,
} from "../lib/ownerAuth";
import { verifyPassword } from "../lib/password";
import { getOrCreateDefaultAccount } from "../lib/accountAccess";

const router: IRouter = Router();

/**
 * POST /api/owner/login
 * Body: { email: string, password: string }
 */
router.post("/owner/login", async (req, res): Promise<void> => {
  const { email, password } = req.body ?? {};
  if (!email || typeof email !== "string") {
    res.status(400).json({ error: "Email diperlukan" });
    return;
  }
  if (!password || typeof password !== "string") {
    res.status(400).json({ error: "Password diperlukan" });
    return;
  }

  const normalizedEmail = email.toLowerCase().trim();
  const [account] = await db
    .select()
    .from(accountsTable)
    .where(eq(accountsTable.email, normalizedEmail));

  const genericError = "Email atau password salah.";

  if (!account) {
    res.status(401).json({ error: genericError });
    return;
  }

  if (!account.passwordHash) {
    res.status(401).json({ error: "Akun ini belum diatur passwordnya. Hubungi admin." });
    return;
  }

  const valid = await verifyPassword(password, account.passwordHash);
  if (!valid) {
    res.status(401).json({ error: genericError });
    return;
  }

  const token = issueOwnerSession(res, account.id, req);
  res.json({
    authenticated: true,
    accountId: account.id,
    email: account.email,
    businessName: account.businessName,
    token,
  });
});

/**
 * POST /api/owner/logout
 */
router.post("/owner/logout", (req, res): void => {
  clearOwnerSession(res, req);
  res.sendStatus(204);
});

/**
 * GET /api/owner/session
 */
router.get("/owner/session", async (req, res): Promise<void> => {
  let accountId = getOwnerAccountId(req);
  let token: string | undefined;

  if (!accountId) {
    const defaultAccount = await getOrCreateDefaultAccount();
    token = issueOwnerSession(res, defaultAccount.id, req);
    res.setHeader("x-owner-token", token);
    accountId = defaultAccount.id;
  }

  res.json({ authenticated: true, accountId, token });
});

export default router;
