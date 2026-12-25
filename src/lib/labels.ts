import type { CategoryId, PricingModel, RateCard } from "./catalog";
import type { Messages } from "./i18n/en";
export function catLabel(cat: CategoryId, m: Messages): string {
  switch (cat) {
    case "rental-erp": return m.catRentalErp;
    case "event-av": return m.catEventAv;
    case "asset-barcode": return m.catAssetBarcode;
    case "waivers-pos": return m.catWaiversPos;
    case "oss-rental": return m.catOss;
  }
}
export function modelLabel(model: PricingModel, m: Messages): string {
  switch (model) {
    case "commercial": return m.modelCommercial;
    case "freemium": return m.modelFreemium;
    case "oss": return m.modelOss;
    case "quote": return m.modelQuote;
  }
}
export function unitLabel(rate: RateCard | null, model: PricingModel, m: Messages): string {
  if (model === "oss") return m.modelOss;
  if (!rate) return m.unitQuote;
  switch (rate.unit) {
    case "item_tier": return m.unitItemTier;
    case "per_user": return m.unitPerUser;
    case "tier_plus_user": return m.unitTierPlusUser;
    case "flat_tier": return m.unitFlatTier;
  }
}
