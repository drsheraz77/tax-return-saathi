import type { Request, Response } from "express";
import { z } from "zod";
import { sdk } from "./_core/sdk";
import { getLatestTaxNews, getTaxNewsFeedSettingByTaskUid, upsertTaxNewsItems } from "./db";

const officialUrl = z.string().url().refine((value) => {
  const url = new URL(value);
  return url.hostname === "www.fbr.gov.pk" && (url.pathname.startsWith("/pr") || url.pathname.startsWith("/updates-press-releases"));
}, "Only official FBR press-release URLs are accepted.");

const incomingItem = z.object({
  fingerprint: z.string().trim().min(8).max(128),
  sourceUrl: officialUrl,
  title: z.string().trim().min(4).max(500),
  titleUrdu: z.string().trim().max(500).optional(),
  summary: z.string().trim().min(20).max(1600),
  summaryUrdu: z.string().trim().max(1600).optional(),
  publishedAt: z.coerce.date(),
});
const incomingPayload = z.object({ items: z.array(incomingItem).max(20) });

export async function taxNewsHandler(req: Request, res: Response) {
  try {
    const user = await sdk.authenticateRequest(req);
    if (!user.isCron || !user.taskUid) return res.status(403).json({ error: "cron-only" });
    const setting = await getTaxNewsFeedSettingByTaskUid(user.taskUid);
    if (!setting) return res.json({ ok: true, skipped: "orphan" });
    const payload = incomingPayload.parse(req.body);
    await upsertTaxNewsItems(payload.items.map((item) => ({
      sourceLabel: "FBR Press Releases",
      ...item,
    })));
    return res.json({ ok: true, stored: payload.items.length, refreshedAt: new Date().toISOString() });
  } catch (error) {
    console.error("[Tax news] scheduled ingestion failed", error);
    return res.status(500).json({ error: String(error), timestamp: new Date().toISOString() });
  }
}

export async function taxNewsListHandler(req: Request, res: Response) {
  try {
    const rawLimit = Number(req.query.limit ?? 8);
    const items = await getLatestTaxNews(Number.isFinite(rawLimit) ? rawLimit : 8);
    return res.json({ items, sourceScope: "FBR Press Releases", generatedAt: new Date().toISOString() });
  } catch (error) {
    console.error("[Tax news] public feed failed", error);
    return res.status(503).json({ error: "News feed unavailable" });
  }
}
