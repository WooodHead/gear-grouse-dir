import { useEffect, useMemo, useState } from "react";
import { BUDGET_SCENARIOS, COMPARE_PAIRS, GUIDES } from "../data/collections";
import {
  CATEGORIES, estimateMonthly, formatMoney, items, logoPath, middleRange, previewPath, pricedItems,
  type BillingCycle, type CategoryId, type PricingModel, type RentalTool,
} from "../lib/catalog";
import { DEFAULT_ITEMS, DEFAULT_SEATS, PRO_PRICE_USD, VERIFIED_DATE } from "../lib/constants";
import { fmt } from "../lib/i18n";
import type { Messages } from "../lib/i18n/en";
import { localizePath, type SiteLocale } from "../lib/i18n-prefix-seo";
import { catLabel, unitLabel } from "../lib/labels";

interface DiscoveredItem { slug: string; name: string; githubUrl: string; description: string; stars: number; license: string; }
const PAGE_SIZE = 20;
const PRESETS: Array<[number, number, string]> = [[150, 2, "150i / 2s"], [500, 5, "500i / 5s"], [1500, 12, "1500i / 12s"], [5000, 25, "5000i / 25s"]];

export function DirectoryView({ locale, m }: { locale: SiteLocale; m: Messages }) {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<CategoryId | "all">("all");
  const [model, setModel] = useState<PricingModel | "all">("all");
  const [view, setView] = useState<"cards" | "table">("cards");
  const [page, setPage] = useState(1);
  const [skuCount, setSkuCount] = useState(DEFAULT_ITEMS);
  const [seats, setSeats] = useState(DEFAULT_SEATS);
  const [cycle, setCycle] = useState<BillingCycle>("annual");
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [presetLabel, setPresetLabel] = useState("");
  const [presetMsg, setPresetMsg] = useState("");
  const [discovered, setDiscovered] = useState<DiscoveredItem[]>([]);

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const rawItems = sp.get("items"); const rawSeats = sp.get("seats");
    const itN = rawItems !== null && rawItems !== "" ? Number(rawItems) : NaN;
    const stN = rawSeats !== null && rawSeats !== "" ? Number(rawSeats) : NaN;
    const cy = sp.get("cycle"); const q = sp.get("q"); const ca = sp.get("cat") as CategoryId | null;
    if (Number.isFinite(itN) && itN >= 1 && itN <= 100000) setSkuCount(Math.round(itN));
    if (Number.isFinite(stN) && stN >= 1 && stN <= 1000) setSeats(Math.round(stN));
    if (cy === "monthly" || cy === "annual") setCycle(cy);
    if (q) setQuery(q);
    if (ca && CATEGORIES.includes(ca)) setCat(ca);
  }, []);
  useEffect(() => {
    fetch("/api/discovery/items").then((r) => r.json()).then((d: unknown) => {
      const obj = d as { ok?: boolean; items?: DiscoveredItem[] };
      if (obj.ok && Array.isArray(obj.items)) setDiscovered(obj.items.slice(0, 6));
    }).catch(() => {});
  }, []);

  const inputs = useMemo(() => ({ items: skuCount, seats, cycle }), [skuCount, seats, cycle]);
  const band = useMemo(() => middleRange(inputs), [inputs]);
  const ossCount = useMemo(() => items.filter((it) => it.model === "oss").length, []);
  const catCounts = useMemo(() => {
    const map: Record<string, number> = { all: items.length };
    for (const c of CATEGORIES) map[c] = items.filter((it) => it.cat === c).length;
    return map;
  }, []);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((it) => {
      if (cat !== "all" && it.cat !== cat) return false;
      if (model !== "all" && it.model !== model) return false;
      if (q && !`${it.name} ${it.desc} ${it.cat} ${it.rate?.note || ""} ${it.oss?.repo || ""}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [query, cat, model]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  function toggleCompare(slug: string) {
    setCompareSlugs((prev) => prev.includes(slug) ? prev.filter((s) => s !== slug) : prev.length < 2 ? [...prev, slug] : [prev[1], slug]);
  }
  async function savePreset() {
    const label = presetLabel.trim() || `${skuCount}i · ${seats}s`; setPresetMsg("");
    try {
      const resp = await fetch("/api/presets", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ label, items: skuCount, seats, cycle }) });
      if (resp.status === 401) { setPresetMsg(m.calcPresetAuth); return; }
      if (resp.ok) { setPresetMsg(m.calcPresetSaved); setPresetLabel(""); }
    } catch { setPresetMsg(m.calcPresetAuth); }
  }
  const renderPrice = (it: RentalTool) => {
    const est = estimateMonthly(it, inputs);
    if (it.model === "oss") return "$0";
    if (est === null) return m.modelQuote;
    return formatMoney(est);
  };

  return (
    <div className="gg-wrap">
      <section className="gg-banner">
        <div className="gg-banner-grid">
          <div>
            <span className="gg-eyebrow">{fmt(m.heroEyebrow, { date: VERIFIED_DATE, count: items.length })}</span>
            <h1>{m.heroTitle}</h1>
            <p className="gg-banner-sub">{m.heroSub}</p>
          </div>
          <div className="gg-kpi-ledger" aria-label="Directory summary">
            <div className="gg-kpi-cell"><span className="gg-kpi-val">{items.length}</span><span className="gg-kpi-lbl">{m.statTotal}</span></div>
            <div className="gg-kpi-cell"><span className="gg-kpi-val">{pricedItems.length}</span><span className="gg-kpi-lbl">{m.statModeled}</span></div>
            <div className="gg-kpi-cell"><span className="gg-kpi-val">{ossCount}</span><span className="gg-kpi-lbl">{m.statOss}</span></div>
            <div className="gg-kpi-cell"><span className="gg-kpi-val">{formatMoney(band.low)}–{formatMoney(band.high)}</span><span className="gg-kpi-lbl">{m.statBand}</span></div>
          </div>
        </div>
      </section>

      <section className="gg-spec-bar" aria-label="Cost estimator">
        <div className="gg-spec-top">
          <div className="gg-chips">
            {PRESETS.map(([iVal, sVal, lbl]) => (
              <button key={lbl} type="button" className={`gg-chip ${skuCount === iVal && seats === sVal ? "is-active" : ""}`} onClick={() => { setSkuCount(iVal); setSeats(sVal); }}>{lbl}</button>
            ))}
          </div>
          <div className="gg-preset-form">
            <input className="gg-preset-input" type="text" maxLength={40} value={presetLabel} placeholder={m.calcPresetPlaceholder} onChange={(e) => setPresetLabel(e.target.value)} />
            <button type="button" className="gg-btn gg-btn-outline gg-btn-sm" onClick={savePreset}>{m.calcSavePreset}</button>
          </div>
        </div>
        <div className="gg-spec-mid">
          <div className="gg-slider-box">
            <div className="gg-slabel"><label htmlFor="gg-items">{m.stripItems}</label><span className="gg-mono">{skuCount.toLocaleString("en-US")}</span></div>
            <input id="gg-items" className="gg-range" type="range" min={25} max={10000} step={25} value={Math.min(10000, skuCount)} onChange={(e) => setSkuCount(Number(e.target.value))} />
          </div>
          <div className="gg-slider-box">
            <div className="gg-slabel"><label htmlFor="gg-seats">{m.stripSeats}</label><span className="gg-mono">{seats}</span></div>
            <input id="gg-seats" className="gg-range" type="range" min={1} max={50} step={1} value={Math.min(50, seats)} onChange={(e) => setSeats(Number(e.target.value))} />
          </div>
          <div className="gg-cycle-toggle" role="group" aria-label={m.stripCycle}>
            <button type="button" className={cycle === "annual" ? "is-active" : undefined} onClick={() => setCycle("annual")}>{m.cycleAnnual}</button>
            <button type="button" className={cycle === "monthly" ? "is-active" : undefined} onClick={() => setCycle("monthly")}>{m.cycleMonthly}</button>
          </div>
          <div className="gg-band-box">
            <div className="gg-band-lbl">{fmt(m.calcRangeLabel, { count: band.sampleCount })}</div>
            <div className="gg-band-val">{formatMoney(band.low)}–{formatMoney(band.high)} {m.estPerMonth}</div>
          </div>
        </div>
        {presetMsg ? <p style={{ margin: "10px 0 0", fontSize: 12.5, color: "var(--gg-slate)", fontWeight: 600 }}>{presetMsg}</p> : null}
        <div className="gg-spec-foot">
          <p className="gg-disclaimer">{m.calcDisclaimer}</p>
          <div className="gg-foot-actions">
            <a className="gg-btn gg-btn-outline gg-btn-sm" href={`/api/export/workbook?mode=sample&items=${skuCount}&seats=${seats}&cycle=${cycle}`}>{m.calcSampleBtn}</a>
            <a className="gg-btn gg-btn-accent gg-btn-sm" href={localizePath("/export", locale)}>{fmt(m.calcProBtn, { price: `$${PRO_PRICE_USD}` })}</a>
          </div>
        </div>
      </section>

      <div className="gg-tabs" role="tablist" aria-label="Categories">
        <button type="button" role="tab" aria-selected={cat === "all"} className={`gg-tab ${cat === "all" ? "is-active" : ""}`} onClick={() => { setCat("all"); setPage(1); }}>{m.catAll} <span className="gg-tab-count">{catCounts.all}</span></button>
        {CATEGORIES.map((c) => (
          <button key={c} type="button" role="tab" aria-selected={cat === c} className={`gg-tab ${cat === c ? "is-active" : ""}`} onClick={() => { setCat(c); setPage(1); }}>{catLabel(c, m)} <span className="gg-tab-count">{catCounts[c]}</span></button>
        ))}
      </div>

      <div className="gg-toolbar">
        <input className="gg-search" type="search" value={query} placeholder={m.searchPlaceholder} aria-label={m.searchPlaceholder} onChange={(e) => { setQuery(e.target.value); setPage(1); }} />
        <select className="gg-select" aria-label="Pricing model" value={model} onChange={(e) => { setModel(e.target.value as PricingModel | "all"); setPage(1); }}>
          <option value="all">{m.filterAll}</option>
          <option value="commercial">{m.filterCommercial}</option>
          <option value="freemium">{m.filterFreemium}</option>
          <option value="oss">{m.filterOss}</option>
          <option value="quote">{m.filterQuote}</option>
        </select>
        <span className="gg-count-lbl">{fmt(m.resultsCount, { count: filtered.length })}</span>
        <div className="gg-view-toggle">
          <button type="button" className={view === "cards" ? "is-active" : undefined} onClick={() => setView("cards")}>{m.viewCards}</button>
          <button type="button" className={view === "table" ? "is-active" : undefined} onClick={() => setView("table")}>{m.viewTable}</button>
        </div>
        {(query || cat !== "all" || model !== "all") ? (
          <button type="button" className="gg-btn gg-btn-outline gg-btn-sm" onClick={() => { setQuery(""); setCat("all"); setModel("all"); setPage(1); }}>{m.resetFilters}</button>
        ) : null}
      </div>

      {pageItems.length === 0 ? (
        <div className="gg-panel" style={{ textAlign: "center", padding: 36 }}><p style={{ margin: 0, color: "var(--gg-ink-muted)" }}>{m.emptyResults}</p></div>
      ) : view === "cards" ? (
        <div className="gg-spec-grid">
          {pageItems.map((it) => {
            const added = compareSlugs.includes(it.slug);
            return (
              <article key={it.slug} className="gg-hcard">
                <a className="gg-hthumb" href={localizePath(`/tools/${it.slug}`, locale)}>
                  <img src={previewPath(it.slug)} alt={`${it.name} homepage preview`} loading="lazy" />
                </a>
                <div className="gg-hbody">
                  <div>
                    <div className="gg-hhead">
                      <a className="gg-htitle-row" href={localizePath(`/tools/${it.slug}`, locale)}>
                        <img className="gg-logo" src={logoPath(it.slug)} alt="" loading="lazy" />
                        <span className="gg-hname">{it.name}</span>
                      </a>
                      <span className="gg-hprice">{renderPrice(it)}{it.rate || it.model === "oss" ? <small> {m.estPerMonth}</small> : null}</span>
                    </div>
                    <p className="gg-hdesc">{it.desc}</p>
                  </div>
                  <div className="gg-hfoot">
                    <div className="gg-tags">
                      <span className="gg-pill gg-pill-slate">{catLabel(it.cat, m)}</span>
                      <span className={`gg-pill ${it.model === "oss" ? "gg-pill-marigold" : it.rate ? "gg-pill-rust" : ""}`}>{unitLabel(it.rate, it.model, m)}</span>
                      {it.rate?.freeTier ? <span className="gg-pill">{m.freeTierBadge}</span> : null}
                    </div>
                    <div className="gg-hacts">
                      <button type="button" className="gg-link-sm" onClick={() => toggleCompare(it.slug)}>{added ? m.comparedBtn : m.compareBtn}</button>
                      <a className="gg-link-sm" style={{ color: "var(--gg-accent)" }} href={localizePath(`/tools/${it.slug}`, locale)}>{m.details}</a>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="gg-table-wrap">
          <table className="gg-table">
            <thead><tr><th>{m.colPlatform}</th><th>{m.colCategory}</th><th>{m.colBilling}</th><th>{m.colEstimate}</th><th>{m.colAction}</th></tr></thead>
            <tbody>
              {pageItems.map((it) => (
                <tr key={it.slug}>
                  <td><a style={{ display: "inline-flex", alignItems: "center", gap: 8, fontWeight: 700 }} href={localizePath(`/tools/${it.slug}`, locale)}><img className="gg-logo" src={logoPath(it.slug)} alt="" loading="lazy" />{it.name}</a></td>
                  <td>{catLabel(it.cat, m)}</td>
                  <td>{unitLabel(it.rate, it.model, m)}</td>
                  <td className="gg-price-num">{renderPrice(it)}</td>
                  <td><button type="button" className="gg-link-sm" onClick={() => toggleCompare(it.slug)}>{compareSlugs.includes(it.slug) ? m.comparedBtn : m.compareBtn}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 ? (
        <div className="gg-pagination">
          <button type="button" className="gg-btn gg-btn-outline gg-btn-sm" disabled={safePage <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>←</button>
          <span className="gg-mono" style={{ fontSize: 13 }}>{safePage} / {totalPages}</span>
          <button type="button" className="gg-btn gg-btn-outline gg-btn-sm" disabled={safePage >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>→</button>
        </div>
      ) : null}

      {discovered.length > 0 ? (
        <section className="gg-section">
          <div className="gg-sec-head"><div><h2>{m.discoveryTitle}</h2><p>{m.discoverySub}</p></div></div>
          <div className="gg-grid-3">
            {discovered.map((d) => (
              <a key={d.slug} className="gg-card" href={d.githubUrl} target="_blank" rel="nofollow noopener noreferrer">
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}>
                  <h3>{d.name}</h3>
                  <span className="gg-pill gg-pill-marigold">{d.license}</span>
                </div>
                <p>{d.description}</p>
                <span className="gg-mono" style={{ fontSize: 12, color: "var(--gg-slate)" }}>{fmt(m.ossStars, { stars: d.stars.toLocaleString("en-US") })}</span>
              </a>
            ))}
          </div>
        </section>
      ) : null}

      <section className="gg-section">
        <div className="gg-sec-head">
          <div><h2>{m.featuredCompareTitle}</h2><p>{m.featuredCompareSub}</p></div>
          <a className="gg-link-sm" href={localizePath("/compare", locale)}>{m.viewAll} →</a>
        </div>
        <div className="gg-grid-3">
          {COMPARE_PAIRS.slice(0, 6).map((cp) => (
            <a key={cp.slug} className="gg-card" href={localizePath(`/compare/${cp.slug}`, locale)}><h3>{cp.title}</h3><p>{cp.focus}</p></a>
          ))}
        </div>
      </section>

      <section className="gg-section">
        <div className="gg-sec-head">
          <div><h2>{m.featuredBudgetTitle}</h2><p>{m.featuredBudgetSub}</p></div>
          <a className="gg-link-sm" href={localizePath("/budget", locale)}>{m.viewAll} →</a>
        </div>
        <div className="gg-grid-3">
          {BUDGET_SCENARIOS.slice(0, 6).map((s) => (
            <a key={s.slug} className="gg-card" href={localizePath(`/budget/${s.slug}`, locale)}>
              <span className="gg-pill gg-pill-slate" style={{ alignSelf: "flex-start" }}>{s.items}i · {s.seats}s · {s.cycle}</span>
              <h3>{s.title}</h3><p>{s.persona}</p>
            </a>
          ))}
        </div>
      </section>

      <section className="gg-section">
        <div className="gg-sec-head">
          <div><h2>{m.featuredGuidesTitle}</h2><p>{m.featuredGuidesSub}</p></div>
          <a className="gg-link-sm" href={localizePath("/guides", locale)}>{m.viewAll} →</a>
        </div>
        <div className="gg-grid-2">
          {GUIDES.map((g) => (
            <a key={g.slug} className="gg-card" href={localizePath(`/guides/${g.slug}`, locale)}><h3>{g.title}</h3><p>{g.summary}</p></a>
          ))}
        </div>
      </section>

      {compareSlugs.length > 0 ? (
        <div className="gg-tray">
          <span>{fmt(m.compareTray, { count: compareSlugs.length })}</span>
          <a className="gg-btn gg-btn-accent gg-btn-sm" href={localizePath(compareSlugs.length === 2 ? `/compare/${compareSlugs[0]}-vs-${compareSlugs[1]}` : `/compare?a=${compareSlugs[0]}`, locale)}>{m.openCompare}</a>
          <button type="button" className="gg-link-sm" style={{ color: "var(--gg-header-muted)" }} onClick={() => setCompareSlugs([])}>{m.clearCompare}</button>
        </div>
      ) : null}
    </div>
  );
}
