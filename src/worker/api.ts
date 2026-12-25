import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { z } from "zod";
import { CATEGORIES, items, pricedItems } from "../lib/catalog";
import { BRAND_NAME, DEFAULT_ITEMS, DEFAULT_SEATS, FEATURED_PRICE_USD, PRO_PRICE_USD, PROD_HOST, PROD_ORIGIN, PRODUCT_ID, VERIFIED_DATE } from "../lib/constants";
import { fetchWindseedUpstream, loadDirectoryAccountOverview, readCookieValue, registerDirectoryAccountRoutes } from "../lib/shared-kit/directory-account-routes";
import { isHumanAnalyticsRequest } from "../lib/shared-kit/worker-platform-proxy";
import { buildRentalWorkbook } from "../lib/workbook";
import { listDiscoveredTools } from "./discovery";

export { BRAND_NAME, PROD_ORIGIN, PRODUCT_ID };
export const SESSION_COOKIE = "gg_session";
export interface Env { ASSETS?: Fetcher; DB: D1Database; WINDSEED_AUTH?: Fetcher; WINDSEED_ACCOUNT_ORIGIN?: string; SITE_STAGE?: string; INDEXNOW_KEY?: string; }

const allowedEvents = ["directory_visit", "tool_opened", "price_opened", "search_used", "compare_added", "compare_opened", "sample_download", "export_download", "checkout_started", "vendor_submitted", "claim_clicked", "feedback_sent", "pricing_view", "budget_changed", "budget_saved", "submission_created", "pro_download"] as const;
const metricSchema = z.object({ eventName: z.enum(allowedEvents), routePath: z.string().max(180).default("/"), locale: z.string().max(16).default("en"), meta: z.record(z.string(), z.union([z.string().max(120), z.number(), z.boolean()])).default({}) });
const presetSchema = z.object({ label: z.string().trim().min(1).max(80), items: z.number().int().min(1).max(100000), seats: z.number().int().min(1).max(1000), cycle: z.enum(["annual", "monthly"]) });
const submissionSchema = z.object({ toolSlug: z.string().trim().regex(/^[a-z0-9-]{0,80}$/).default(""), toolName: z.string().trim().min(2).max(120), website: z.string().trim().url().refine((u) => u.startsWith("https://"), "HTTPS required"), category: z.enum(CATEGORIES as [string, ...string[]]), summary: z.string().trim().min(10).max(600), pricingModel: z.enum(["commercial", "freemium", "oss", "quote"]).default("commercial"), startingPrice: z.string().trim().max(80).default(""), contactEmail: z.string().trim().email().max(180), tier: z.enum(["free", "featured"]).default("free") });
const feedbackSchema = z.object({ message: z.string().trim().min(5).max(1200), email: z.string().trim().email().max(180).optional(), routePath: z.string().max(180).default("/") });

function isAllowedOrigin(origin: string | null): boolean {
  if (!origin) return true;
  try {
    const h = new URL(origin).hostname;
    return h === PROD_HOST || h === "geargrouse-dev.windseed.app" || h === "localhost" || h === "127.0.0.1";
  } catch { return false; }
}
function numParam(raw: string | undefined, fallback: number, min: number, max: number): number {
  if (raw === undefined || raw === "") return fallback;
  const v = Number(raw); if (!Number.isFinite(v)) return fallback;
  return Math.max(min, Math.min(max, Math.round(v)));
}

export function createApi() {
  const app = new Hono<{ Bindings: Env }>();
  app.use("/api/*", bodyLimit({ maxSize: 128 * 1024 }));
  app.use("/api/*", async (c, next) => {
    const m = c.req.method;
    if ((m === "POST" || m === "PUT" || m === "PATCH" || m === "DELETE") && !isAllowedOrigin(c.req.header("Origin") || null)) return c.json({ ok: false, error: "origin_forbidden" }, 403);
    await next();
  });
  app.get("/api/health", (c) => c.json({ ok: true, productId: PRODUCT_ID, count: items.length, priced: pricedItems.length, verified: VERIFIED_DATE }));
  registerDirectoryAccountRoutes(app, { productId: PRODUCT_ID, brandName: BRAND_NAME, sessionCookieName: SESSION_COOKIE, defaultWindseedOrigin: "https://windseed.app", proPriceUsd: PRO_PRICE_USD, featuredPriceUsd: FEATURED_PRICE_USD });
  app.get("/api/discovery/items", async (c) => c.json({ ok: true, items: await listDiscoveredTools(c.env.DB, 18) }));
  app.post("/api/metrics", async (c) => {
    if (!isHumanAnalyticsRequest(c.req.raw, PROD_HOST)) return c.json({ ok: true, skipped: true });
    const p = metricSchema.safeParse(await c.req.json().catch(() => null)); if (!p.success) return c.json({ ok: false, error: "invalid_metric" }, 400);
    await c.env.DB.prepare("INSERT INTO gg_events (event_name, route_path, locale, meta_json, created_at) VALUES (?1, ?2, ?3, ?4, ?5)").bind(p.data.eventName, p.data.routePath, p.data.locale, JSON.stringify(p.data.meta), new Date().toISOString()).run();
    return c.json({ ok: true });
  });
  app.get("/api/presets", async (c) => {
    const token = readCookieValue(c.req.raw, SESSION_COOKIE); if (!token) return c.json({ ok: true, presets: [] });
    const ov = await loadDirectoryAccountOverview(c.env, token, PRODUCT_ID); if (!ov.loggedIn || !ov.accountId) return c.json({ ok: true, presets: [] });
    const res = await c.env.DB.prepare("SELECT id, label, items, seats, cycle, created_at AS createdAt FROM gg_presets WHERE owner_user_id = ?1 ORDER BY created_at DESC LIMIT 20").bind(ov.accountId).all();
    return c.json({ ok: true, presets: res.results || [] });
  });
  app.post("/api/presets", async (c) => {
    const token = readCookieValue(c.req.raw, SESSION_COOKIE); if (!token) return c.json({ ok: false, error: "auth_required" }, 401);
    const ov = await loadDirectoryAccountOverview(c.env, token, PRODUCT_ID); if (!ov.loggedIn || !ov.accountId) return c.json({ ok: false, error: "auth_required" }, 401);
    const p = presetSchema.safeParse(await c.req.json().catch(() => null)); if (!p.success) return c.json({ ok: false, error: "invalid_preset" }, 400);
    const id = `pre_${crypto.randomUUID().replace(/-/g, "").slice(0, 14)}`; const now = new Date().toISOString();
    await c.env.DB.prepare("INSERT INTO gg_presets (id, owner_user_id, label, items, seats, cycle, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)").bind(id, ov.accountId, p.data.label, p.data.items, p.data.seats, p.data.cycle, now).run();
    return c.json({ ok: true, id, createdAt: now }, 201);
  });
  app.post("/api/submissions", async (c) => {
    const p = submissionSchema.safeParse(await c.req.json().catch(() => null)); if (!p.success) return c.json({ ok: false, error: "invalid_submission" }, 400);
    const token = readCookieValue(c.req.raw, SESSION_COOKIE); const ov = token ? await loadDirectoryAccountOverview(c.env, token, PRODUCT_ID) : null;
    const id = `sub_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`; const now = new Date().toISOString();
    const slug = p.data.toolSlug || p.data.toolName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 64);
    await c.env.DB.prepare("INSERT INTO gg_submissions (id, tool_slug, tool_name, website, category, summary, pricing_model, starting_price, contact_email, owner_user_id, tier, status, badge_verified, dofollow, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, 'pending', 0, 0, ?12, ?12)").bind(id, slug, p.data.toolName, p.data.website, p.data.category, p.data.summary, p.data.pricingModel, p.data.startingPrice, p.data.contactEmail, ov?.accountId || null, p.data.tier, now).run();
    return c.json({ ok: true, id, tier: p.data.tier, status: "pending" }, 201);
  });
  app.get("/api/export/workbook", async (c) => {
    const mode = c.req.query("mode") === "pro" ? "pro" : "sample";
    if (mode === "pro") {
      const token = readCookieValue(c.req.raw, SESSION_COOKIE); if (!token) return c.json({ ok: false, error: "pro_required" }, 401);
      const ov = await loadDirectoryAccountOverview(c.env, token, PRODUCT_ID); if (!ov.loggedIn || !ov.active) return c.json({ ok: false, error: "pro_required" }, ov.loggedIn ? 403 : 401);
    }
    const sku = numParam(c.req.query("items"), DEFAULT_ITEMS, 1, 100000);
    const seats = numParam(c.req.query("seats"), DEFAULT_SEATS, 1, 1000);
    const cycle = c.req.query("cycle") === "monthly" ? "monthly" : "annual";
    const bytes = buildRentalWorkbook({ mode, inputs: { items: sku, seats, cycle } });
    return new Response(Buffer.from(bytes), { status: 200, headers: { "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Content-Disposition": `attachment; filename="${mode === "pro" ? `geargrouse-2026-rental-pro-${sku}i-${seats}s.xlsx` : "geargrouse-2026-rental-sample.xlsx"}"`, "Cache-Control": "no-store" } });
  });
  app.post("/api/feedback", async (c) => {
    const p = feedbackSchema.safeParse(await c.req.json().catch(() => null)); if (!p.success) return c.json({ ok: false, error: "invalid_feedback" }, 400);
    const session = readCookieValue(c.req.raw, SESSION_COOKIE);
    const res = await fetchWindseedUpstream(c.env, "/api/feedback", { method: "POST", headers: { "Content-Type": "application/json", ...(session ? { Cookie: `ws_session=${session}` } : {}) }, body: JSON.stringify({ ...p.data, product: PRODUCT_ID, siteOrigin: PROD_ORIGIN }) });
    return new Response(await res.text(), { status: res.status, headers: { "Content-Type": "application/json; charset=utf-8" } });
  });
  return app;
}
