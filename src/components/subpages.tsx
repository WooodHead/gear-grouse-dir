import { useEffect, useState } from "react";
import { BUDGET_SCENARIOS, COMPARE_PAIRS, GUIDES } from "../data/collections";
import { bySlug, estimateMonthly, formatMoney, items, logoPath, previewPath, pricedItems } from "../lib/catalog";
import { DEFAULT_ITEMS, DEFAULT_SEATS } from "../lib/constants";
import { loadGuideDoc, type GuideDoc } from "../lib/guides";
import { fmt } from "../lib/i18n";
import type { Messages } from "../lib/i18n/en";
import { localizePath, type SiteLocale } from "../lib/i18n-prefix-seo";
import { catLabel, modelLabel, unitLabel } from "../lib/labels";

export function ToolDetailView({ slug, locale, m }: { slug: string; locale: SiteLocale; m: Messages }) {
  const it = bySlug.get(slug);
  if (!it) return <div className="gg-wrap gg-page"><h1>404</h1><a href={localizePath("/", locale)}>{m.backDirectory}</a></div>;
  const est = estimateMonthly(it, { items: DEFAULT_ITEMS, seats: DEFAULT_SEATS, cycle: "annual" });
  const related = COMPARE_PAIRS.filter((p) => p.a === slug || p.b === slug).slice(0, 6);
  return (
    <div className="gg-wrap gg-page">
      <p style={{ margin: "0 0 12px" }}><a className="gg-link-sm" href={localizePath("/", locale)}>← {m.backDirectory}</a></p>
      <div className="gg-detail-hero">
        <div className="gg-panel">
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
            <img className="gg-logo" style={{ width: 40, height: 40 }} src={logoPath(it.slug)} alt="" />
            <div><h1>{it.name}</h1><span className="gg-pill gg-pill-slate">{catLabel(it.cat, m)}</span></div>
          </div>
          <p style={{ margin: "0 0 14px", color: "var(--gg-ink-muted)" }}>{it.desc}</p>
          <div className="gg-kpis">
            <div className="gg-kpi-box"><span>{m.toolPlanLabel}</span><strong style={{ fontSize: 15 }}>{it.rate ? it.rate.planName : it.model === "oss" ? m.modelOss : m.modelQuote}</strong></div>
            <div className="gg-kpi-box"><span>{m.toolAnnualLabel}</span><strong>{it.rate ? formatMoney(it.rate.annualMonthly) : it.model === "oss" ? "$0" : m.modelQuote}</strong></div>
            <div className="gg-kpi-box"><span>{m.toolEstLabel}</span><strong>{est === null ? m.modelQuote : formatMoney(est)}</strong></div>
          </div>
          {it.rate ? <p style={{ fontSize: 13.5, color: "var(--gg-ink)" }}>{it.rate.note}</p> : null}
          {it.oss ? (
            <div className="gg-kpis">
              <div className="gg-kpi-box"><span>{m.toolOssLicense}</span><strong style={{ fontSize: 15 }}>{it.oss.license}</strong></div>
              <div className="gg-kpi-box"><span>{m.toolOssStars}</span><strong>{it.oss.stars.toLocaleString("en-US")}</strong></div>
              <div className="gg-kpi-box"><span>{m.toolOssUpdated}</span><strong style={{ fontSize: 15 }}>{it.oss.pushedAt}</strong></div>
            </div>
          ) : null}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
            <a className="gg-btn gg-btn-accent" href={it.url} target="_blank" rel="nofollow noopener noreferrer">{m.visitSite}</a>
            <a className="gg-btn gg-btn-outline" href={it.pricingUrl} target="_blank" rel="nofollow noopener noreferrer">{m.pricingPage}</a>
          </div>
          <div className="gg-disclaimer-bar">{m.calcDisclaimer}</div>
        </div>
        <div className="gg-detail-img"><img src={previewPath(it.slug)} alt={`${it.name} preview`} /></div>
      </div>
      {related.length > 0 ? (
        <section className="gg-section">
          <div className="gg-sec-head"><h2>{m.toolRelated}</h2></div>
          <div className="gg-grid-3">{related.map((p) => <a key={p.slug} className="gg-card" href={localizePath(`/compare/${p.slug}`, locale)}><h3>{p.title}</h3><p>{p.focus}</p></a>)}</div>
        </section>
      ) : null}
    </div>
  );
}

export function CompareView({ pairSlug, locale, m }: { pairSlug?: string; locale: SiteLocale; m: Messages }) {
  const parts = pairSlug ? pairSlug.split("-vs-") : [];
  const [aSlug, setASlug] = useState(parts[0] && bySlug.has(parts[0]) ? parts[0] : COMPARE_PAIRS[0].a);
  const [bSlug, setBSlug] = useState(parts[1] && bySlug.has(parts[1]) ? parts[1] : COMPARE_PAIRS[0].b);
  const ta = bySlug.get(aSlug) || items[0]; const tb = bySlug.get(bSlug) || items[1];
  const rows: Array<[number, number]> = [[150, 2], [500, 5], [1500, 12], [5000, 25]];
  return (
    <div className="gg-wrap gg-page">
      <h1>{pairSlug ? `${ta.name} vs ${tb.name}` : m.compareTitle}</h1>
      <p className="gg-lead">{m.compareSub}</p>
      <div className="gg-grid-2" style={{ marginBottom: 20 }}>
        <label className="gg-field"><span>{m.comparePickA}</span><select className="gg-select" value={aSlug} onChange={(e) => setASlug(e.target.value)}>{items.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}</select></label>
        <label className="gg-field"><span>{m.comparePickB}</span><select className="gg-select" value={bSlug} onChange={(e) => setBSlug(e.target.value)}>{items.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}</select></label>
      </div>
      <div className="gg-table-wrap" style={{ marginBottom: 24 }}>
        <table className="gg-table">
          <thead><tr><th>Metric</th><th>{ta.name}</th><th>{tb.name}</th></tr></thead>
          <tbody>
            <tr><td>{m.colCategory}</td><td>{catLabel(ta.cat, m)}</td><td>{catLabel(tb.cat, m)}</td></tr>
            <tr><td>{m.colBilling}</td><td>{unitLabel(ta.rate, ta.model, m)}</td><td>{unitLabel(tb.rate, tb.model, m)}</td></tr>
            <tr><td>{m.submitModel}</td><td>{modelLabel(ta.model, m)}</td><td>{modelLabel(tb.model, m)}</td></tr>
            {rows.map(([itN, stN]) => {
              const ea = estimateMonthly(ta, { items: itN, seats: stN, cycle: "annual" });
              const eb = estimateMonthly(tb, { items: itN, seats: stN, cycle: "annual" });
              return <tr key={`${itN}-${stN}`}><td className="gg-mono">{itN}i · {stN}s</td><td className="gg-price-num">{ea === null ? m.modelQuote : formatMoney(ea)}</td><td className="gg-price-num">{eb === null ? m.modelQuote : formatMoney(eb)}</td></tr>;
            })}
            <tr><td>Notes</td><td>{ta.rate?.note || ta.oss?.repo || m.modelQuote}</td><td>{tb.rate?.note || tb.oss?.repo || m.modelQuote}</td></tr>
          </tbody>
        </table>
      </div>
      <div className="gg-sec-head"><h2>{m.comparePopular}</h2></div>
      <div className="gg-grid-3">{COMPARE_PAIRS.map((p) => <a key={p.slug} className="gg-card" href={localizePath(`/compare/${p.slug}`, locale)}><h3>{p.title}</h3><p>{p.focus}</p></a>)}</div>
    </div>
  );
}

export function BudgetView({ scenarioSlug, locale, m }: { scenarioSlug?: string; locale: SiteLocale; m: Messages }) {
  const s = scenarioSlug ? BUDGET_SCENARIOS.find((x) => x.slug === scenarioSlug) : undefined;
  if (!s) {
    return (
      <div className="gg-wrap gg-page">
        <h1>{m.budgetTitle}</h1><p className="gg-lead">{m.budgetSub}</p>
        <div className="gg-grid-3">{BUDGET_SCENARIOS.map((x) => <a key={x.slug} className="gg-card" href={localizePath(`/budget/${x.slug}`, locale)}><span className="gg-pill gg-pill-slate" style={{ alignSelf: "flex-start" }}>{x.items}i · {x.seats}s · {x.cycle}</span><h3>{x.title}</h3><p>{x.persona}</p></a>)}</div>
      </div>
    );
  }
  return (
    <div className="gg-wrap gg-page">
      <h1>{s.title}</h1><p className="gg-lead">{s.persona}</p>
      <div className="gg-kpis">
        <div className="gg-kpi-box"><span>{m.budgetMetricItems}</span><strong>{s.items.toLocaleString("en-US")}</strong></div>
        <div className="gg-kpi-box"><span>{m.budgetMetricSeats}</span><strong>{s.seats}</strong></div>
        <div className="gg-kpi-box"><span>{m.budgetMetricCycle}</span><strong>{s.cycle === "annual" ? m.cycleAnnual : m.cycleMonthly}</strong></div>
      </div>
      <p style={{ margin: "0 0 18px" }}><a className="gg-btn gg-btn-accent" href={localizePath(`/?items=${s.items}&seats=${s.seats}&cycle=${s.cycle}`, locale)}>{m.budgetApply}</a></p>
      <div className="gg-table-wrap"><table className="gg-table"><thead><tr><th>{m.colPlatform}</th><th>{m.colCategory}</th><th>{m.colBilling}</th><th>{m.colEstimate}</th></tr></thead><tbody>{pricedItems.map((it) => { const est = estimateMonthly(it, { items: s.items, seats: s.seats, cycle: s.cycle }); return <tr key={it.slug}><td><a style={{ fontWeight: 600 }} href={localizePath(`/tools/${it.slug}`, locale)}>{it.name}</a></td><td>{catLabel(it.cat, m)}</td><td>{unitLabel(it.rate, it.model, m)}</td><td className="gg-price-num">{est === null ? m.modelQuote : formatMoney(est)}</td></tr>; })}</tbody></table></div>
    </div>
  );
}

export function GuidesIndexView({ locale, m }: { locale: SiteLocale; m: Messages }) {
  return (
    <div className="gg-wrap gg-page">
      <h1>{m.guidesTitle}</h1><p className="gg-lead">{m.guidesSub}</p>
      <div className="gg-grid-2">{GUIDES.map((g) => <a key={g.slug} className="gg-card" href={localizePath(`/guides/${g.slug}`, locale)}><h3>{g.title}</h3><p>{g.summary}</p><span className="gg-link-sm" style={{ color: "var(--gg-accent)", padding: 0 }}>{m.guideRead} →</span></a>)}</div>
    </div>
  );
}

export function GuideArticleView({ slug, locale, m }: { slug: string; locale: SiteLocale; m: Messages }) {
  const [doc, setDoc] = useState<GuideDoc | null>(null);
  useEffect(() => { loadGuideDoc(slug, locale).then(setDoc); }, [slug, locale]);
  if (!doc) return <div className="gg-wrap gg-page"><p>Loading guide…</p></div>;
  return (
    <article className="gg-wrap gg-page gg-article">
      <p style={{ margin: "0 0 12px" }}><a className="gg-link-sm" href={localizePath("/guides", locale)}>← {m.navGuides}</a></p>
      <span className="gg-eyebrow">{fmt(m.guidePublished, { date: doc.publishedDate })}</span>
      <h1>{doc.title}</h1>
      {doc.subtitle ? <p className="gg-lead">{doc.subtitle}</p> : null}
      {doc.disclaimer ? <div className="gg-disclaimer-bar">{doc.disclaimer}</div> : null}
      {doc.sections.map((sec, idx) => (
        <section key={idx}>
          <h2>{sec.heading}</h2>
          {sec.paragraphs?.map((p, i) => <p key={i}>{p}</p>)}
          {sec.bullets ? <ul>{sec.bullets.map((b, i) => <li key={i}>{b}</li>)}</ul> : null}
          {sec.table ? (
            <div className="gg-table-wrap" style={{ margin: "14px 0" }}>
              <table className="gg-table">
                <thead><tr>{sec.table.headers.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
                <tbody>{sec.table.rows.map((row, ri) => <tr key={ri}>{row.map((cell, ci) => <td key={ci}>{cell}</td>)}</tr>)}</tbody>
              </table>
            </div>
          ) : null}
        </section>
      ))}
      {doc.faqs?.length ? (
        <section><h2>{m.guideFaq}</h2>{doc.faqs.map((fq, i) => <div key={i} className="gg-faq-item"><h3>{fq.q}</h3><p>{fq.a}</p></div>)}</section>
      ) : null}
      {doc.sources?.length ? (
        <section><h2>{m.guideSources}</h2><ul>{doc.sources.map((sr, i) => <li key={i}><a style={{ color: "var(--gg-slate)" }} href={sr.url} target="_blank" rel="nofollow noopener noreferrer">{sr.label}</a></li>)}</ul></section>
      ) : null}
    </article>
  );
}
