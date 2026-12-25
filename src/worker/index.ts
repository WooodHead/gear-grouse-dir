import handler from "@tanstack/react-start/server-entry";
import { BUDGET_SCENARIOS, COMPARE_PAIRS, GUIDES } from "../data/collections";
import { items, pricedItems } from "../lib/catalog";
import { PROD_HOST, PROD_ORIGIN, VERIFIED_DATE } from "../lib/constants";
import { BILINGUAL_ONLY_LOCALES, buildLegacyLangRedirectResponse, buildMultilingualRobotsTxt, buildMultilingualSitemapXml, extractLocaleFromPathname, finalizeMultilingualPageHeaders, stripLocalePrefix, type MultilingualSitemapEntry } from "../lib/i18n-prefix-seo";
import { proxyPostHogRequest } from "../lib/shared-kit/worker-platform-proxy";
import { createApi, type Env } from "./api";
import { runDiscoverySync } from "./discovery";

const api = createApi();
const staticRoutes = ["/", "/compare", "/budget", "/pricing", "/export", "/submit", "/privacy", "/terms", "/refund", "/media-credits"];
const sitemapEntries: MultilingualSitemapEntry[] = [
  ...staticRoutes.map((p) => ({ path: p, priority: p === "/" ? "1.0" : "0.7" })),
  ...items.map((it) => ({ path: `/tools/${it.slug}`, priority: "0.75" })),
  ...COMPARE_PAIRS.map((p) => ({ path: `/compare/${p.slug}`, priority: "0.7" })),
  ...BUDGET_SCENARIOS.map((s) => ({ path: `/budget/${s.slug}`, priority: "0.7" })),
  { path: "/guides", priority: "0.8", locales: BILINGUAL_ONLY_LOCALES },
  ...GUIDES.map((g) => ({ path: `/guides/${g.slug}`, priority: "0.85", locales: BILINGUAL_ONLY_LOCALES })),
];
const knownBarePaths = new Set<string>(["/", "/compare", "/budget", "/guides", "/pricing", "/export", "/submit", "/account", "/privacy", "/terms", "/refund", "/media-credits", ...items.map((it) => `/tools/${it.slug}`), ...COMPARE_PAIRS.map((p) => `/compare/${p.slug}`), ...BUDGET_SCENARIOS.map((s) => `/budget/${s.slug}`), ...GUIDES.map((g) => `/guides/${g.slug}`)]);
const NOT_FOUND_HTML = (zh: boolean) => `<!doctype html><html lang="${zh ? "zh-CN" : "en"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>404 | GearGrouse</title><style>body{margin:0;background:#f9f7f3;color:#241917;font-family:system-ui,sans-serif;display:flex;min-height:100vh;align-items:center;justify-content:center;padding:24px}main{max-width:460px;background:#fffdfa;border:1px solid #ded6c8;border-radius:8px;padding:32px;text-align:center}a{display:inline-block;margin-top:16px;background:#b93815;color:#fff;text-decoration:none;padding:10px 20px;border-radius:6px;font-weight:600}</style></head><body><main><h1>${zh ? "未找到该页面（404）" : "Page not found (404)"}</h1><p>${zh ? "该路径在 GearGrouse 目录中不存在。" : "The page you requested does not exist on GearGrouse."}</p><a href="${zh ? "/zh" : "/"}">${zh ? "返回首页" : "Back to directory"}</a></main></body></html>`;

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url); const pathname = url.pathname;
    if (pathname === "/favicon.ico") return new Response(null, { status: 204, headers: { "Cache-Control": "public, max-age=86400" } });
    if (pathname.startsWith("/ph/")) return proxyPostHogRequest(request);
    if (pathname.startsWith("/api/")) return api.fetch(request, env, ctx);
    if (pathname === "/robots.txt") return buildMultilingualRobotsTxt(PROD_ORIGIN, url.hostname === PROD_HOST);
    if (pathname === "/sitemap.xml") return new Response(buildMultilingualSitemapXml(PROD_ORIGIN, sitemapEntries, VERIFIED_DATE), { status: 200, headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
    if (pathname === "/llms.txt") return new Response(["# GearGrouse", "> 2026 Equipment, Tool, AV & Event Rental Software Pricing Directory.", `- Catalog size: ${items.length} verified platforms (${pricedItems.length} modeled USD rate cards or clean-SPDX OSS repos).`, `- Primary URL: ${PROD_ORIGIN}`, "- Notice: Informational software pricing reference only; not equipment safety, OSHA/LOLER/PUWER inspection certification, commercial rental liability or damage-waiver legal advice, insurance underwriting, DOT/fleet compliance certification, or PCI-DSS sign-off."].join("\n"), { status: 200, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
    const legacy = buildLegacyLangRedirectResponse(request); if (legacy) return legacy;
    if (pathname.startsWith("/assets/") || pathname.startsWith("/media/") || (env.INDEXNOW_KEY && pathname === `/${env.INDEXNOW_KEY}.txt`)) { if (env.ASSETS) return env.ASSETS.fetch(request); }
    const norm = pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
    const loc = extractLocaleFromPathname(norm); const bare = stripLocalePrefix(norm);
    const isDyn = bare.startsWith("/compare/") && (() => { const ps = bare.slice("/compare/".length).split("-vs-"); return ps.length === 2 && items.some((it) => it.slug === ps[0]) && items.some((it) => it.slug === ps[1]); })();
    if (!knownBarePaths.has(bare) && !isDyn) return new Response(NOT_FOUND_HTML(loc === "zh" || loc === "zh-tw"), { status: 404, headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex", "Cache-Control": "no-store" } });
    return finalizeMultilingualPageHeaders(await handler.fetch(request), request, { isProdHost: url.hostname === PROD_HOST });
  },
  async scheduled(_controller: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> { ctx.waitUntil(runDiscoverySync(env.DB)); },
};
