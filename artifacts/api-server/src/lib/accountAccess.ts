import { eq, sql } from "drizzle-orm";
import { db, accountsTable, scenariosTable, type Account } from "@workspace/db";
import { logger } from "./logger";

/**
 * Loads the account by its primary key. Throws if not found.
 */
export async function getAccountById(id: number): Promise<Account> {
  const [account] = await db
    .select()
    .from(accountsTable)
    .where(eq(accountsTable.id, id));

  if (!account) {
    throw new Error(`Account ${id} not found`);
  }
  return account;
}

export async function getOrCreateDefaultAccount(): Promise<Account> {
  const defaultEmail = "owner@yastar.id";
  const [existing] = await db
    .select()
    .from(accountsTable)
    .where(eq(accountsTable.email, defaultEmail));

  if (existing) {
    return existing;
  }

  const [created] = await db
    .insert(accountsTable)
    .values({
      clerkUserId: "default_owner",
      email: defaultEmail,
      businessName: "Usaha Jasa Yastar",
      tier: "professional",
      scenarioLimit: 9999,
      exportEnabled: true,
      benchmarkAccess: true,
      moduleAccess: {
        target_mundur: true,
        break_even_karyawan: true,
        hpp: true,
        harga_jual: true,
        bep_usaha: true,
        ekspansi: true,
        pinjaman: true,
        pajak: true,
      },
    })
    .returning();

  return created;
}

export async function getScenarioCount(accountId: number): Promise<number> {
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(scenariosTable)
    .where(eq(scenariosTable.accountId, accountId));
  return row?.count ?? 0;
}
