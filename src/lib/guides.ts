import type { SiteLocale } from "./i18n-prefix-seo";
export interface GuideDoc {
  slug: string; title: string; subtitle?: string; publishedDate: string; disclaimer?: string;
  sections: Array<{ heading: string; paragraphs?: string[]; bullets?: string[]; table?: { headers: string[]; rows: string[][] }; }>;
  faqs?: Array<{ q: string; a: string }>; sources?: Array<{ label: string; url: string }>;
}
const guideLoaders: Record<string, () => Promise<GuideDoc>> = {
  "equipment-and-tool-rental-software-pricing-2026:en": () => import("../data/guides/equipment-and-tool-rental-software-pricing-2026.en.json").then((m) => m.default as GuideDoc),
  "equipment-and-tool-rental-software-pricing-2026:zh": () => import("../data/guides/equipment-and-tool-rental-software-pricing-2026.zh.json").then((m) => m.default as GuideDoc),
  "party-event-and-av-rental-software-cost-2026:en": () => import("../data/guides/party-event-and-av-rental-software-cost-2026.en.json").then((m) => m.default as GuideDoc),
  "party-event-and-av-rental-software-cost-2026:zh": () => import("../data/guides/party-event-and-av-rental-software-cost-2026.zh.json").then((m) => m.default as GuideDoc),
  "rental-barcode-waiver-pos-and-yard-ops-stack-2026:en": () => import("../data/guides/rental-barcode-waiver-pos-and-yard-ops-stack-2026.en.json").then((m) => m.default as GuideDoc),
  "rental-barcode-waiver-pos-and-yard-ops-stack-2026:zh": () => import("../data/guides/rental-barcode-waiver-pos-and-yard-ops-stack-2026.zh.json").then((m) => m.default as GuideDoc),
  "open-source-rental-and-asset-tracking-audit-2026:en": () => import("../data/guides/open-source-rental-and-asset-tracking-audit-2026.en.json").then((m) => m.default as GuideDoc),
  "open-source-rental-and-asset-tracking-audit-2026:zh": () => import("../data/guides/open-source-rental-and-asset-tracking-audit-2026.zh.json").then((m) => m.default as GuideDoc),
};
export async function loadGuideDoc(slug: string, locale: SiteLocale): Promise<GuideDoc | null> {
  const isZh = locale === "zh" || locale === "zh-tw";
  const loader = guideLoaders[`${slug}:${isZh ? "zh" : "en"}`] || guideLoaders[`${slug}:en`];
  if (!loader) return null;
  try { return await loader(); } catch { return null; }
}
