import { useEffect, useState } from "react";
import { CATEGORIES, items, pricedItems } from "../lib/catalog";
import { DEFAULT_ITEMS, DEFAULT_SEATS, FEATURED_PRICE_USD, PRO_PRICE_USD, PROD_ORIGIN, PRODUCT_ID, WINDSEED_ORIGIN } from "../lib/constants";
import { fmt } from "../lib/i18n";
import type { Messages } from "../lib/i18n/en";
import { localizePath, type SiteLocale } from "../lib/i18n-prefix-seo";
import { catLabel } from "../lib/labels";

async function startGuestCheckout(planSlug: "pro" | "featured") {
  const res = await fetch(`${WINDSEED_ORIGIN}/api/account/guest-checkout`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId: PRODUCT_ID, planSlug }) });
  const data = (await res.json().catch(() => ({}))) as { checkoutUrl?: string; url?: string };
  const target = data.checkoutUrl || data.url;
  if (target) window.location.href = target;
}

export function PricingView({ locale, m }: { locale: SiteLocale; m: Messages }) {
  return (
    <div className="gg-wrap gg-page">
      <h1>{m.pricingTitle}</h1><p className="gg-lead">{m.pricingSub}</p>
      <div className="gg-grid-3">
        <div className="gg-panel"><h3>{m.pricingFreeTitle}</h3><p className="gg-mono" style={{ fontSize: 28, fontWeight: 700, margin: "8px 0" }}>$0</p><p style={{ color: "var(--gg-ink-muted)", fontSize: 14 }}>{fmt(m.pricingFreeDesc, { total: items.length })}</p><a className="gg-btn gg-btn-outline" href={`/api/export/workbook?mode=sample&items=${DEFAULT_ITEMS}&seats=${DEFAULT_SEATS}&cycle=annual`}>{m.pricingFreeCta}</a></div>
        <div className="gg-panel" style={{ borderColor: "var(--gg-accent)" }}><h3>{m.pricingProTitle}</h3><p className="gg-mono" style={{ fontSize: 28, fontWeight: 700, color: "var(--gg-accent)", margin: "8px 0" }}>${PRO_PRICE_USD} <small style={{ fontSize: 12, color: "var(--gg-ink-soft)" }}>{m.pricingOneTime}</small></p><p style={{ color: "var(--gg-ink-muted)", fontSize: 14 }}>{fmt(m.pricingProDesc, { count: pricedItems.length })}</p><button type="button" className="gg-btn gg-btn-accent" onClick={() => startGuestCheckout("pro")}>{fmt(m.pricingProCta, { price: `$${PRO_PRICE_USD}` })}</button></div>
        <div className="gg-panel"><h3>{m.pricingFeatTitle}</h3><p className="gg-mono" style={{ fontSize: 28, fontWeight: 700, margin: "8px 0" }}>${FEATURED_PRICE_USD} <small style={{ fontSize: 12, color: "var(--gg-ink-soft)" }}>{m.pricingOneTime}</small></p><p style={{ color: "var(--gg-ink-muted)", fontSize: 14 }}>{m.pricingFeatDesc}</p><a className="gg-btn gg-btn-slate" href={localizePath("/submit", locale)}>{fmt(m.pricingFeatCta, { price: `$${FEATURED_PRICE_USD}` })}</a></div>
      </div>
      <div className="gg-disclaimer-bar">{m.calcDisclaimer}</div>
    </div>
  );
}

export function ExportView({ locale, m }: { locale: SiteLocale; m: Messages }) {
  const [skuCount, setSkuCount] = useState(DEFAULT_ITEMS);
  const [seats, setSeats] = useState(DEFAULT_SEATS);
  const [cycle, setCycle] = useState<"annual" | "monthly">("annual");
  const [active, setActive] = useState(false);
  useEffect(() => { fetch("/api/account/overview").then((r) => r.json()).then((d: unknown) => { const o = d as { active?: boolean }; if (o.active) setActive(true); }).catch(() => {}); }, []);
  const signInUrl = `${WINDSEED_ORIGIN}/api/account/google/start?returnTo=${encodeURIComponent(`${PROD_ORIGIN}${localizePath("/export", locale)}`)}`;
  return (
    <div className="gg-wrap gg-page">
      <h1>{m.exportTitle}</h1><p className="gg-lead">{m.exportSub}</p>
      <div className="gg-panel" style={{ marginBottom: 20 }}>
        <div className="gg-grid-3">
          <label className="gg-field"><span>{m.stripItems}</span><input className="gg-input" type="number" min={1} max={100000} value={skuCount} onChange={(e) => setSkuCount(Math.max(1, Number(e.target.value) || 1))} /></label>
          <label className="gg-field"><span>{m.stripSeats}</span><input className="gg-input" type="number" min={1} max={1000} value={seats} onChange={(e) => setSeats(Math.max(1, Number(e.target.value) || 1))} /></label>
          <label className="gg-field"><span>{m.stripCycle}</span><select className="gg-select" value={cycle} onChange={(e) => setCycle(e.target.value === "monthly" ? "monthly" : "annual")}><option value="annual">{m.cycleAnnual}</option><option value="monthly">{m.cycleMonthly}</option></select></label>
        </div>
      </div>
      <div className="gg-grid-2">
        <div className="gg-panel"><h2>{m.exportSampleHeading}</h2><p style={{ color: "var(--gg-ink-muted)" }}>{m.exportSampleBody}</p><a className="gg-btn gg-btn-outline" href={`/api/export/workbook?mode=sample&items=${skuCount}&seats=${seats}&cycle=${cycle}`}>{m.calcSampleBtn}</a></div>
        <div className="gg-panel" style={{ borderColor: "var(--gg-accent)" }}><h2>{fmt(m.exportProHeading, { count: pricedItems.length })}</h2><p style={{ color: "var(--gg-ink-muted)" }}>{m.exportProBody}</p>{active ? <a className="gg-btn gg-btn-accent" href={`/api/export/workbook?mode=pro&items=${skuCount}&seats=${seats}&cycle=${cycle}`}>{m.exportDownloadPro}</a> : <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}><button type="button" className="gg-btn gg-btn-accent" onClick={() => startGuestCheckout("pro")}>{fmt(m.exportUnlockPro, { price: `$${PRO_PRICE_USD}` })}</button><a className="gg-btn gg-btn-outline" href={signInUrl}>{m.accountSignIn}</a></div>}</div>
      </div>
      <div className="gg-disclaimer-bar">{m.calcDisclaimer}</div>
    </div>
  );
}

export function SubmitView({ locale, m }: { locale: SiteLocale; m: Messages }) {
  const [name, setName] = useState(""); const [url, setUrl] = useState(""); const [cat, setCat] = useState("rental-erp");
  const [model, setModel] = useState("commercial"); const [price, setPrice] = useState(""); const [email, setEmail] = useState("");
  const [summary, setSummary] = useState(""); const [tier, setTier] = useState<"free" | "featured">("free"); const [msg, setMsg] = useState("");
  const signInUrl = `${WINDSEED_ORIGIN}/api/account/google/start?returnTo=${encodeURIComponent(`${PROD_ORIGIN}${localizePath("/submit", locale)}`)}`;
  async function onSubmit(e: React.FormEvent) {
    e.preventDefault(); setMsg("");
    const resp = await fetch("/api/submissions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ toolName: name, website: url, category: cat, pricingModel: model, startingPrice: price, contactEmail: email, summary, tier }) });
    const d = (await resp.json().catch(() => ({}))) as { ok?: boolean; id?: string };
    if (resp.ok && d.ok) {
      setMsg(fmt(m.submitOk, { id: d.id || "" }));
      if (tier === "featured") await startGuestCheckout("featured");
    } else setMsg(m.submitErr);
  }
  return (
    <div className="gg-wrap gg-page" style={{ maxWidth: 760 }}>
      <h1>{m.submitTitle}</h1><p className="gg-lead">{m.submitSub}</p>
      <form className="gg-panel" onSubmit={onSubmit}>
        <label className="gg-field"><span>{m.submitName}</span><input className="gg-input" required value={name} onChange={(e) => setName(e.target.value)} /></label>
        <label className="gg-field"><span>{m.submitUrl}</span><input className="gg-input" type="url" required placeholder="https://" value={url} onChange={(e) => setUrl(e.target.value)} /></label>
        <div className="gg-grid-2">
          <label className="gg-field"><span>{m.submitCategory}</span><select className="gg-select" value={cat} onChange={(e) => setCat(e.target.value)}>{CATEGORIES.map((c) => <option key={c} value={c}>{catLabel(c, m)}</option>)}</select></label>
          <label className="gg-field"><span>{m.submitModel}</span><select className="gg-select" value={model} onChange={(e) => setModel(e.target.value)}><option value="commercial">{m.modelCommercial}</option><option value="freemium">{m.modelFreemium}</option><option value="oss">{m.modelOss}</option><option value="quote">{m.modelQuote}</option></select></label>
        </div>
        <div className="gg-grid-2">
          <label className="gg-field"><span>{m.submitPrice}</span><input className="gg-input" value={price} onChange={(e) => setPrice(e.target.value)} /></label>
          <label className="gg-field"><span>{m.submitEmail}</span><input className="gg-input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        </div>
        <label className="gg-field"><span>{m.submitSummary}</span><textarea className="gg-textarea" required minLength={10} value={summary} onChange={(e) => setSummary(e.target.value)} /></label>
        <label className="gg-field"><span>{m.submitTier}</span><select className="gg-select" value={tier} onChange={(e) => setTier(e.target.value === "featured" ? "featured" : "free")}><option value="free">{m.submitTierFree}</option><option value="featured">{fmt(m.submitTierFeatured, { price: `$${FEATURED_PRICE_USD}` })}</option></select></label>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}><button type="submit" className="gg-btn gg-btn-accent">{m.submitBtn}</button><a className="gg-btn gg-btn-outline" href={signInUrl}>{m.accountSignIn}</a></div>
        {msg ? <p style={{ marginTop: 12, fontSize: 13.5, fontWeight: 600, color: "var(--gg-slate)" }}>{msg}</p> : null}
      </form>
    </div>
  );
}

export function AccountView({ locale, m }: { locale: SiteLocale; m: Messages }) {
  const [ov, setOv] = useState<{ loggedIn?: boolean; active?: boolean; email?: string | null }>({});
  const [presets, setPresets] = useState<Array<{ id: string; label: string; items: number; seats: number; cycle: string }>>([]);
  useEffect(() => {
    fetch("/api/account/overview").then((r) => r.json()).then((d: unknown) => setOv(d as { loggedIn?: boolean; active?: boolean; email?: string | null })).catch(() => {});
    fetch("/api/presets").then((r) => r.json()).then((d: unknown) => { const o = d as { presets?: Array<{ id: string; label: string; items: number; seats: number; cycle: string }> }; if (Array.isArray(o.presets)) setPresets(o.presets); }).catch(() => {});
  }, []);
  const signInUrl = `${WINDSEED_ORIGIN}/api/account/google/start?returnTo=${encodeURIComponent(`${PROD_ORIGIN}${localizePath("/account", locale)}`)}`;
  async function logout() {
    await fetch("/api/account/logout", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
    window.location.reload();
  }
  return (
    <div className="gg-wrap gg-page" style={{ maxWidth: 760 }}>
      <h1>{m.accountTitle}</h1><p className="gg-lead">{m.accountSub}</p>
      <div className="gg-panel">
        {ov.loggedIn ? (
          <div>
            <p style={{ fontWeight: 700, margin: "0 0 6px" }}>{ov.email}</p>
            <p style={{ color: ov.active ? "var(--gg-slate)" : "var(--gg-ink-muted)", fontWeight: 600 }}>{ov.active ? m.accountActive : m.accountInactive}</p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", margin: "14px 0 22px" }}><a className="gg-btn gg-btn-accent" href={localizePath("/export", locale)}>{m.navExport}</a><button type="button" className="gg-btn gg-btn-outline" onClick={logout}>{m.accountSignOut}</button></div>
            <h3>{m.accountPresets}</h3>
            {presets.length === 0 ? <p style={{ color: "var(--gg-ink-muted)" }}>{m.accountNoPresets}</p> : <ul>{presets.map((p) => <li key={p.id}><a style={{ color: "var(--gg-slate)" }} href={localizePath(`/?items=${p.items}&seats=${p.seats}&cycle=${p.cycle}`, locale)}>{p.label} ({p.items}i · {p.seats}s · {p.cycle})</a></li>)}</ul>}
          </div>
        ) : (
          <div><p style={{ color: "var(--gg-ink-muted)" }}>{m.accountSignedOut}</p><a className="gg-btn gg-btn-accent" href={signInUrl}>{m.accountSignIn}</a></div>
        )}
      </div>
    </div>
  );
}

export function InfoView({ kind, locale, m }: { kind: "privacy" | "terms" | "refund" | "media-credits"; locale: SiteLocale; m: Messages }) {
  const titles = { privacy: m.footerPrivacy, terms: m.footerTerms, refund: m.footerRefund, "media-credits": m.footerMediaCredits };
  return (
    <div className="gg-wrap gg-page" style={{ maxWidth: 760 }}>
      <h1>{titles[kind]}</h1>
      <div className="gg-panel">
        <p>{m.footerNotice}</p>
        <p style={{ color: "var(--gg-ink-muted)", fontSize: 14 }}>
          {kind === "refund" ? "Digital workbook and listing review purchases are processed via Dodo Payments. Contact support@windseed.app within 14 days if an export fails to deliver." : kind === "media-credits" ? "Local logos and homepage screenshots are captured for factual directory identification under nominative reference use." : kind === "privacy" ? "GearGrouse uses minimal analytics without third-party ad networks. Account authentication runs through windseed.app." : "Pricing data is collected from public vendor pages and verified GitHub APIs on the stated verification date and may change at any time."}
        </p>
        <a className="gg-btn gg-btn-outline" href={localizePath("/", locale)}>{m.infoBack}</a>
      </div>
    </div>
  );
}
