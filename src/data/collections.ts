export interface ComparePair { slug: string; a: string; b: string; title: string; focus: string; }
export interface BudgetScenario { slug: string; title: string; persona: string; items: number; seats: number; cycle: "annual" | "monthly"; }
export interface GuideMeta { slug: string; title: string; summary: string; }

export const COMPARE_PAIRS: ComparePair[] = [
  {
    "slug": "booqable-vs-ezrentout",
    "a": "booqable",
    "b": "ezrentout",
    "title": "Booqable vs EZRentOut (2026 Pricing)",
    "focus": "$29-$149 flat tiers vs $399+ (4u incl.)"
  },
  {
    "slug": "booqable-vs-rentman",
    "a": "booqable",
    "b": "rentman",
    "title": "Booqable vs Rentman (2026 Pricing)",
    "focus": "Flat bundle vs modular $39 + $19/user"
  },
  {
    "slug": "booqable-vs-current-rms",
    "a": "booqable",
    "b": "current-rms",
    "title": "Booqable vs Current RMS (2026 Pricing)",
    "focus": "Unlimited items flat vs $84.50 + $52.50/u"
  },
  {
    "slug": "booqable-vs-hirehop",
    "a": "booqable",
    "b": "hirehop",
    "title": "Booqable vs HireHop (2026 Pricing)",
    "focus": "Flat SaaS vs $64 first + $32/extra user"
  },
  {
    "slug": "booqable-vs-quipli",
    "a": "booqable",
    "b": "quipli",
    "title": "Booqable vs Quipli (2026 Pricing)",
    "focus": "$29-$149 SMB vs $500/mo heavy equipment"
  },
  {
    "slug": "booqable-vs-reservety",
    "a": "booqable",
    "b": "reservety",
    "title": "Booqable vs Reservety (2026 Pricing)",
    "focus": "$29 Start vs $59 concierge setup"
  },
  {
    "slug": "booqable-vs-rentrax",
    "a": "booqable",
    "b": "rentrax",
    "title": "Booqable vs Rentrax (2026 Pricing)",
    "focus": "Flat tier vs transaction-banded plan"
  },
  {
    "slug": "ezrentout-vs-quipli",
    "a": "ezrentout",
    "b": "quipli",
    "title": "EZRentOut vs Quipli (2026 Pricing)",
    "focus": "$399 (4u+$20) vs $500 unlimited users"
  },
  {
    "slug": "ezrentout-vs-current-rms",
    "a": "ezrentout",
    "b": "current-rms",
    "title": "EZRentOut vs Current RMS (2026 Pricing)",
    "focus": "$399 base vs $84.50 + $52.50/seat"
  },
  {
    "slug": "ezrentout-vs-rentman",
    "a": "ezrentout",
    "b": "rentman",
    "title": "EZRentOut vs Rentman (2026 Pricing)",
    "focus": "All-in rental ERP vs modular AV suite"
  },
  {
    "slug": "ezrentout-vs-point-of-rental",
    "a": "ezrentout",
    "b": "point-of-rental",
    "title": "EZRentOut vs Point of Rental (2026)",
    "focus": "Published $399 vs custom enterprise quote"
  },
  {
    "slug": "rentman-vs-current-rms",
    "a": "rentman",
    "b": "current-rms",
    "title": "Rentman vs Current RMS (2026 Pricing)",
    "focus": "$39 + $19/u vs $84.50 + $52.50/u"
  },
  {
    "slug": "rentman-vs-hirehop",
    "a": "rentman",
    "b": "hirehop",
    "title": "Rentman vs HireHop (2026 Pricing)",
    "focus": "Modular crew+AV vs $64 + $32/user"
  },
  {
    "slug": "current-rms-vs-hirehop",
    "a": "current-rms",
    "b": "hirehop",
    "title": "Current RMS vs HireHop (2026 Pricing)",
    "focus": "$84.50+$52.50 vs $64+$32/user"
  },
  {
    "slug": "quipli-vs-point-of-rental",
    "a": "quipli",
    "b": "point-of-rental",
    "title": "Quipli vs Point of Rental (2026)",
    "focus": "$6,000/yr clear vs custom quote"
  },
  {
    "slug": "reservety-vs-rentrax",
    "a": "reservety",
    "b": "rentrax",
    "title": "Reservety vs Rentrax (2026 Pricing)",
    "focus": "$59/$99 flat vs $29-$999 tx-banded"
  },
  {
    "slug": "checkfront-gg-vs-rezdy-gg",
    "a": "checkfront-gg",
    "b": "rezdy-gg",
    "title": "Checkfront vs Rezdy (2026 Pricing)",
    "focus": "$99/mo + 3% vs $49/mo + 3% bookings"
  },
  {
    "slug": "snipeit-hosted-vs-sortly-gg",
    "a": "snipeit-hosted",
    "b": "sortly-gg",
    "title": "Snipe-IT Hosted vs Sortly (2026)",
    "focus": "$33.33/$39.99 vs $24/$49 asset app"
  },
  {
    "slug": "snipeit-hosted-vs-shelf-cloud",
    "a": "snipeit-hosted",
    "b": "shelf-cloud",
    "title": "Snipe-IT Hosted vs Shelf Cloud (2026)",
    "focus": "$39.99/mo vs $15.83/mo annual"
  },
  {
    "slug": "upkeep-gg-vs-maintainx-gg",
    "a": "upkeep-gg",
    "b": "maintainx-gg",
    "title": "UpKeep vs MaintainX (2026 Pricing)",
    "focus": "$24/user vs $20/user CMMS"
  },
  {
    "slug": "maintainx-gg-vs-fiix-gg",
    "a": "maintainx-gg",
    "b": "fiix-gg",
    "title": "MaintainX vs Fiix CMMS (2026 Pricing)",
    "focus": "$20/user Basic vs $45/user Basic"
  },
  {
    "slug": "routific-gg-vs-optimoroute-gg",
    "a": "routific-gg",
    "b": "optimoroute-gg",
    "title": "Routific vs OptimoRoute (2026)",
    "focus": "$150 flat 1k orders vs $35.10/driver"
  },
  {
    "slug": "smartwaiver-vs-waiverforever",
    "a": "smartwaiver",
    "b": "waiverforever",
    "title": "Smartwaiver vs WaiverForever (2026)",
    "focus": "$22-$160 tiers vs $19/$39 + overage"
  },
  {
    "slug": "docusign-gg-vs-pandadoc-gg",
    "a": "docusign-gg",
    "b": "pandadoc-gg",
    "title": "Docusign vs PandaDoc (2026 Pricing)",
    "focus": "$11 Personal vs $19/seat Starter"
  },
  {
    "slug": "square-pos-gg-vs-authnet-gg",
    "a": "square-pos-gg",
    "b": "authnet-gg",
    "title": "Square POS vs Authorize.net (2026)",
    "focus": "$0/$49 counter POS vs $25 gateway"
  },
  {
    "slug": "slicktext-gg-vs-simpletexting-gg",
    "a": "slicktext-gg",
    "b": "simpletexting-gg",
    "title": "SlickText vs SimpleTexting (2026)",
    "focus": "$29 500 SMS vs $33.20/mo annual"
  },
  {
    "slug": "helpscout-gg-vs-zendesk-gg",
    "a": "helpscout-gg",
    "b": "zendesk-gg",
    "title": "Help Scout vs Zendesk (2026 Pricing)",
    "focus": "$25/user vs $19/agent Support"
  },
  {
    "slug": "deputy-gg-vs-wheniwork-gg",
    "a": "deputy-gg",
    "b": "wheniwork-gg",
    "title": "Deputy vs When I Work (2026 Pricing)",
    "focus": "$5/user Core vs $2.50 Essentials"
  },
  {
    "slug": "snipe-it-oss-vs-inventree-oss",
    "a": "snipe-it-oss",
    "b": "inventree-oss",
    "title": "Snipe-IT vs InvenTree (OSS Audit)",
    "focus": "AGPL-3.0 assets vs MIT inventory"
  },
  {
    "slug": "homebox-oss-vs-part-db-oss",
    "a": "homebox-oss",
    "b": "part-db-oss",
    "title": "Homebox vs Part-DB (OSS Audit)",
    "focus": "AGPL-3.0 lightweight vs parts DB"
  }
];

export const BUDGET_SCENARIOS: BudgetScenario[] = [
  {
    "slug": "shop-100i-1s-annual",
    "title": "100-SKU Solo Shop (Annual)",
    "persona": "Single-operator photo, bike, or tool shop",
    "items": 100,
    "seats": 1,
    "cycle": "annual"
  },
  {
    "slug": "shop-100i-1s-monthly",
    "title": "100-SKU Solo Shop (Monthly)",
    "persona": "Flexible off-season month-to-month plan",
    "items": 100,
    "seats": 1,
    "cycle": "monthly"
  },
  {
    "slug": "shop-150i-2s-annual",
    "title": "150-SKU Boutique Rental (Annual)",
    "persona": "Two-person weekend party or camera rental",
    "items": 150,
    "seats": 2,
    "cycle": "annual"
  },
  {
    "slug": "shop-150i-2s-monthly",
    "title": "150-SKU Boutique Rental (Monthly)",
    "persona": "Monthly billing benchmark at 2 seats",
    "items": 150,
    "seats": 2,
    "cycle": "monthly"
  },
  {
    "slug": "shop-250i-3s-annual",
    "title": "250-SKU Local Tool Shop (Annual)",
    "persona": "Compact homeowner tool & trailer yard",
    "items": 250,
    "seats": 3,
    "cycle": "annual"
  },
  {
    "slug": "shop-350i-4s-annual",
    "title": "350-SKU AV Kit House (Annual)",
    "persona": "Exact EZRentOut 4-user included seat ceiling",
    "items": 350,
    "seats": 4,
    "cycle": "annual"
  },
  {
    "slug": "fleet-500i-5s-annual",
    "title": "500-SKU Rental Yard (Annual)",
    "persona": "Primary benchmark for independent operators",
    "items": 500,
    "seats": 5,
    "cycle": "annual"
  },
  {
    "slug": "fleet-500i-5s-monthly",
    "title": "500-SKU Rental Yard (Monthly)",
    "persona": "Compare annual vs monthly at 5 seats",
    "items": 500,
    "seats": 5,
    "cycle": "monthly"
  },
  {
    "slug": "fleet-750i-6s-annual",
    "title": "750-SKU Contractor Yard (Annual)",
    "persona": "EZRentOut Premium 6-seat threshold check",
    "items": 750,
    "seats": 6,
    "cycle": "annual"
  },
  {
    "slug": "fleet-800i-8s-annual",
    "title": "800-SKU Tent & Staging Co. (Annual)",
    "persona": "High-season event prep & warehouse team",
    "items": 800,
    "seats": 8,
    "cycle": "annual"
  },
  {
    "slug": "fleet-1000i-10s-annual",
    "title": "1,000-SKU Midsize Fleet (Annual)",
    "persona": "Exact HireHop 10-user ($352/mo) check",
    "items": 1000,
    "seats": 10,
    "cycle": "annual"
  },
  {
    "slug": "fleet-1000i-10s-monthly",
    "title": "1,000-SKU Midsize Fleet (Monthly)",
    "persona": "Peak summer monthly billing test",
    "items": 1000,
    "seats": 10,
    "cycle": "monthly"
  },
  {
    "slug": "fleet-1500i-12s-annual",
    "title": "1,500-SKU AV Production (Annual)",
    "persona": "Twelve power users across staging crews",
    "items": 1500,
    "seats": 12,
    "cycle": "annual"
  },
  {
    "slug": "fleet-1500i-12s-monthly",
    "title": "1,500-SKU AV Production (Monthly)",
    "persona": "Peak touring month seat stress test",
    "items": 1500,
    "seats": 12,
    "cycle": "monthly"
  },
  {
    "slug": "fleet-2000i-15s-annual",
    "title": "2,000-SKU Regional Yard (Annual)",
    "persona": "Mid-market equipment fleet vs Quipli $500",
    "items": 2000,
    "seats": 15,
    "cycle": "annual"
  },
  {
    "slug": "fleet-2500i-18s-annual",
    "title": "2,500-SKU Multi-Crew Fleet (Annual)",
    "persona": "Growing contractor fleet + CMMS stack",
    "items": 2500,
    "seats": 18,
    "cycle": "annual"
  },
  {
    "slug": "fleet-3000i-20s-annual",
    "title": "3,000-SKU Dual-Yard Ops (Annual)",
    "persona": "Compare per-seat vs unlimited-user Core",
    "items": 3000,
    "seats": 20,
    "cycle": "annual"
  },
  {
    "slug": "fleet-3500i-22s-annual",
    "title": "3,500-SKU Event Warehouse (Annual)",
    "persona": "Large wedding & furniture warehouse",
    "items": 3500,
    "seats": 22,
    "cycle": "annual"
  },
  {
    "slug": "fleet-5000i-25s-annual",
    "title": "5,000-SKU Flagship Fleet (Annual)",
    "persona": "Full regional heavy-equipment operator",
    "items": 5000,
    "seats": 25,
    "cycle": "annual"
  },
  {
    "slug": "fleet-5000i-25s-monthly",
    "title": "5,000-SKU Flagship Fleet (Monthly)",
    "persona": "Monthly cashflow ceiling at 25 seats",
    "items": 5000,
    "seats": 25,
    "cycle": "monthly"
  },
  {
    "slug": "fleet-7500i-35s-annual",
    "title": "7,500-SKU 3-Branch Rental (Annual)",
    "persona": "Three-yard branch network seat scaling",
    "items": 7500,
    "seats": 35,
    "cycle": "annual"
  },
  {
    "slug": "fleet-10000i-50s-annual",
    "title": "10,000-SKU Regional Chain (Annual)",
    "persona": "50-seat upper slider benchmark",
    "items": 10000,
    "seats": 50,
    "cycle": "annual"
  },
  {
    "slug": "seasonal-400i-2s-offpeak",
    "title": "400-SKU Off-Peak Winter (2 Seats)",
    "persona": "Winter skeleton crew seat-scaling check",
    "items": 400,
    "seats": 2,
    "cycle": "monthly"
  },
  {
    "slug": "high-sku-2500i-4s-lean",
    "title": "2,500-SKU Lean Team (4 Seats)",
    "persona": "Small counter staff managing large catalog",
    "items": 2500,
    "seats": 4,
    "cycle": "annual"
  }
];

export const GUIDES: GuideMeta[] = [
  {
    "slug": "equipment-and-tool-rental-software-pricing-2026",
    "title": "Equipment & Tool Rental Software Pricing Guide (2026)",
    "summary": "Compares flat tiers, base-plus-seat plans, and unlimited-user models across Booqable, EZRentOut, Quipli, Rentrax, Reservety, HireHop, and Point of Rental."
  },
  {
    "slug": "party-event-and-av-rental-software-cost-2026",
    "title": "Party, Event & AV Rental Software Cost Guide (2026)",
    "summary": "Breaks down Rentman modular power-user pricing, Current RMS first-plus-extra seats, HireHop, Checkfront, Rezdy, and scheduling tools for production houses."
  },
  {
    "slug": "rental-barcode-waiver-pos-and-yard-ops-stack-2026",
    "title": "Barcode, Waivers, CMMS & Delivery Stack Guide (2026)",
    "summary": "Models companion ops budgets for Sortly, Snipe-IT Hosted, Shelf, UpKeep, MaintainX, Fiix, Smartwaiver, WaiverForever, Routific, OptimoRoute, and POS across 150/500/2,500-SKU shops."
  },
  {
    "slug": "open-source-rental-and-asset-tracking-audit-2026",
    "title": "Open-Source Rental & Asset Management Audit (2026)",
    "summary": "Audits every clean-SPDX active repository (incl. Snipe-IT, InvenTree, Homebox, Part-DB & Atlas CMMS), media-skipped repos, and excluded NOASSERTION/stale projects."
  }
];
