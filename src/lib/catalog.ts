import rawCatalog from "../data/catalog.json";
export type CategoryId = "rental-erp" | "event-av" | "asset-barcode" | "waivers-pos" | "oss-rental";
export type PricingModel = "commercial" | "freemium" | "oss" | "quote";
export type BillingCycle = "annual" | "monthly";
export interface ItemTier { maxItems: number; annualMonthly: number; monthlyRate: number; }
export interface RateCard {
  unit: "item_tier" | "per_user" | "tier_plus_user" | "flat_tier";
  planName: string;
  annualMonthly: number;
  monthlyRate: number;
  extraUserAnnual?: number;
  extraUserMonthly?: number;
  includedUsers?: number;
  minMonthly?: number;
  tiers?: ItemTier[];
  freeTier?: boolean;
  note: string;
  sourceUrl: string;
  verifiedDate: string;
}
export interface OssInfo { repo: string; license: string; stars: number; pushedAt: string; archived?: boolean; }
export interface RentalTool {
  slug: string; name: string; cat: CategoryId; model: PricingModel;
  desc: string; url: string; pricingUrl: string; rate: RateCard | null; oss?: OssInfo | null;
}
export interface EstimateInputs { items: number; seats: number; cycle: BillingCycle; }
export const CATEGORIES: CategoryId[] = ["rental-erp", "event-av", "asset-barcode", "waivers-pos", "oss-rental"];
const catalogData = rawCatalog as { verifiedDate: string; items: RentalTool[] };
export const CATALOG_VERIFIED_DATE = catalogData.verifiedDate;
export const items: RentalTool[] = catalogData.items;
export const pricedItems: RentalTool[] = items.filter((it) => it.rate !== null || it.model === "oss");
export const bySlug = new Map<string, RentalTool>(items.map((it) => [it.slug, it]));

export function estimateMonthly(item: RentalTool, input: EstimateInputs): number | null {
  if (item.model === "oss") return 0;
  const r = item.rate;
  if (!r) return null;
  const sku = Math.max(1, Math.round(input.items || 1));
  const seats = Math.max(1, Math.round(input.seats || 1));
  const base = input.cycle === "annual" ? r.annualMonthly : r.monthlyRate;
  if (r.unit === "item_tier" && r.tiers?.length) {
    const m = r.tiers.find((t) => sku <= t.maxItems) || r.tiers[r.tiers.length - 1];
    return Math.round((input.cycle === "annual" ? m.annualMonthly : m.monthlyRate) * 100) / 100;
  }
  if (r.unit === "tier_plus_user") {
    const incl = r.includedUsers ?? 0;
    const extraRate = input.cycle === "annual" ? (r.extraUserAnnual ?? 0) : (r.extraUserMonthly ?? 0);
    const total = base + Math.max(0, seats - incl) * extraRate;
    return Math.round(total * 100) / 100;
  }
  if (r.unit === "per_user") {
    const total = base * seats;
    return Math.round((r.minMonthly ? Math.max(r.minMonthly, total) : total) * 100) / 100;
  }
  return Math.round(base * 100) / 100;
}

export function formatMoney(n: number): string {
  return `$${n.toLocaleString("en-US", { maximumFractionDigits: n % 1 === 0 ? 0 : 2 })}`;
}
export function middleRange(input: EstimateInputs): { low: number; high: number; sampleCount: number } {
  const vals = items.map((it) => estimateMonthly(it, input)).filter((v): v is number => v !== null && v > 0).sort((a, b) => a - b);
  if (vals.length === 0) return { low: 0, high: 0, sampleCount: 0 };
  return { low: vals[Math.floor(vals.length * 0.2)], high: vals[Math.min(vals.length - 1, Math.floor(vals.length * 0.8))], sampleCount: vals.length };
}
export function logoPath(slug: string): string { return `/media/items/logos/${slug}.png`; }
export function previewPath(slug: string): string { return `/media/items/previews/${slug}.jpg`; }
