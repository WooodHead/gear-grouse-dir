import type { ReactNode } from "react";
import { BRAND_MONOGRAM, BRAND_NAME } from "../lib/constants";
import type { Messages } from "../lib/i18n/en";
import { LOCALE_DESCRIPTORS, SUPPORTED_LOCALES, localizePath, stripLocalePrefix, type SiteLocale } from "../lib/i18n-prefix-seo";

export function SiteShell({ locale, m, activePath, children }: { locale: SiteLocale; m: Messages; activePath: string; children: ReactNode }) {
  const bare = stripLocalePrefix(activePath || "/");
  const nav = [
    { href: "/", label: m.navDirectory, match: bare === "/" || bare.startsWith("/tools/") },
    { href: "/compare", label: m.navCompare, match: bare.startsWith("/compare") },
    { href: "/budget", label: m.navBudget, match: bare.startsWith("/budget") },
    { href: "/guides", label: m.navGuides, match: bare.startsWith("/guides") },
    { href: "/pricing", label: m.navPricing, match: bare === "/pricing" || bare === "/export" },
  ];
  return (
    <div>
      <header className="gg-header">
        <div className="gg-wrap gg-header-inner">
          <a className="gg-brand" href={localizePath("/", locale)}>
            <span className="gg-monogram" aria-hidden="true">{BRAND_MONOGRAM}</span>
            <span>{BRAND_NAME}</span>
          </a>
          <nav className="gg-nav" aria-label="Main navigation">
            {nav.map((it) => (
              <a key={it.href} href={localizePath(it.href, locale)} className={it.match ? "is-active" : undefined}>{it.label}</a>
            ))}
          </nav>
          <div className="gg-header-actions">
            <select
              className="gg-lang-select"
              aria-label={m.langLabel}
              value={locale}
              onChange={(e) => {
                const next = e.target.value as SiteLocale;
                window.location.href = localizePath(bare, next);
              }}
            >
              {SUPPORTED_LOCALES.map((lc) => (
                <option key={lc} value={lc}>{LOCALE_DESCRIPTORS[lc].nativeLabel}</option>
              ))}
            </select>
            <a className="gg-acct-btn" href={localizePath("/account", locale)}>{m.navAccount}</a>
          </div>
        </div>
      </header>
      <main>{children}</main>
      <footer className="gg-footer">
        <div className="gg-wrap">
          <div className="gg-footer-grid">
            <div>
              <a className="gg-brand" style={{ color: "var(--gg-ink)", marginBottom: 10 }} href={localizePath("/", locale)}>
                <span className="gg-monogram" aria-hidden="true">{BRAND_MONOGRAM}</span>
                <span>{BRAND_NAME}</span>
              </a>
              <p style={{ margin: "6px 0 0", fontSize: 13, lineHeight: 1.55 }}>{m.footerNotice}</p>
            </div>
            <div>
              <h4>{m.footerGroupExplore}</h4>
              <ul>
                <li><a href={localizePath("/", locale)}>{m.navDirectory}</a></li>
                <li><a href={localizePath("/compare", locale)}>{m.navCompare}</a></li>
                <li><a href={localizePath("/budget", locale)}>{m.navBudget}</a></li>
                <li><a href={localizePath("/guides", locale)}>{m.navGuides}</a></li>
              </ul>
            </div>
            <div>
              <h4>{m.footerGroupResources}</h4>
              <ul>
                <li><a href={localizePath("/pricing", locale)}>{m.navPricing}</a></li>
                <li><a href={localizePath("/export", locale)}>{m.navExport}</a></li>
                <li><a href={localizePath("/submit", locale)}>{m.navSubmit}</a></li>
                <li><a href={localizePath("/account", locale)}>{m.navAccount}</a></li>
              </ul>
            </div>
            <div>
              <h4>{m.footerGroupCompany}</h4>
              <ul>
                <li><a href={localizePath("/privacy", locale)}>{m.footerPrivacy}</a></li>
                <li><a href={localizePath("/terms", locale)}>{m.footerTerms}</a></li>
                <li><a href={localizePath("/refund", locale)}>{m.footerRefund}</a></li>
                <li><a href={localizePath("/media-credits", locale)}>{m.footerMediaCredits}</a></li>
              </ul>
            </div>
          </div>
          <div className="gg-footer-bottom">
            <span>{m.footerCopyright}</span>
            <span>{m.tagline}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
