import { Router, type IRouter } from "express";
import { db, cmsTable, DEFAULT_CMS_LANDING, type CMSLandingContent } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAdminAuth } from "../lib/adminAuth";

const router: IRouter = Router();

/**
 * GET /api/cms/landing
 * Public endpoint to fetch current landing page content.
 */
router.get("/cms/landing", async (_req, res): Promise<void> => {
  try {
    const [row] = await db.select().from(cmsTable).limit(1);
    if (!row || !row.content) {
      res.json(DEFAULT_CMS_LANDING);
      return;
    }
    const merged: CMSLandingContent = {
      ...DEFAULT_CMS_LANDING,
      ...(row.content as Partial<CMSLandingContent>),
    };
    res.json(merged);
  } catch (error) {
    console.error("Failed to fetch CMS landing page content:", error);
    // Return default content as fallback to prevent page error
    res.json(DEFAULT_CMS_LANDING);
  }
});

/**
 * PUT /api/cms/landing
 * Admin-only endpoint to update landing page content.
 */
router.put("/cms/landing", requireAdminAuth, async (req, res): Promise<void> => {
  try {
    const incoming = req.body as Partial<CMSLandingContent>;
    const [existing] = await db.select().from(cmsTable).limit(1);

    const currentContent: CMSLandingContent = existing?.content
      ? { ...DEFAULT_CMS_LANDING, ...existing.content }
      : DEFAULT_CMS_LANDING;

    const updatedContent: CMSLandingContent = {
      ...currentContent,
      ...incoming,
      // sanitize nested features if provided
      features: Array.isArray(incoming.features) ? incoming.features : currentContent.features,
      // sanitize nested pricing plans if provided
      pricingPlans: Array.isArray(incoming.pricingPlans) ? incoming.pricingPlans : currentContent.pricingPlans,
    };

    if (existing) {
      await db
        .update(cmsTable)
        .set({
          content: updatedContent,
          updatedAt: new Date(),
        })
        .where(eq(cmsTable.id, existing.id));
    } else {
      await db.insert(cmsTable).values({
        content: updatedContent,
        updatedAt: new Date(),
      });
    }

    res.json({ success: true, content: updatedContent });
  } catch (error) {
    console.error("Failed to update CMS landing page content:", error);
    res.status(500).json({ error: "Gagal menyimpan perubahan CMS landing page" });
  }
});

export default router;
