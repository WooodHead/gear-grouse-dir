import { createFileRoute } from "@tanstack/react-router";
import { DirectoryView } from "../components/directory";
import { AccountView, ExportView, InfoView, PricingView, SubmitView } from "../components/pages";
import { SiteShell } from "../components/shell";
import { BudgetView, CompareView, GuideArticleView, GuidesIndexView, ToolDetailView } from "../components/subpages";
import { BUDGET_SCENARIOS, COMPARE_PAIRS, GUIDES } from "../data/collections";
import { bySlug } from "../lib/catalog";
import { PROD_ORIGIN } from "../lib/constants";
import { loadMessages } from "../lib/i18n";
import en from "../lib/i18n/en";
import { BILINGUAL_ONLY_LOCALES, extractLocaleFromPathname, stripLocalePrefix } from "../lib/i18n-prefix-seo";
import { buildNoImageSeoHead } from "../lib/seo-head";

export const Route = createFileRoute("/$")({
  loader: async ({ params }) => {
    const raw = `/${params._splat || ""}`.replace(/\/+$/, "") || "/";
    const locale = extractLocaleFromPathname(raw);
    const bare = stripLocalePrefix(raw);
    const m = await loadMessages(locale);
    return { raw, locale, bare, m };
  },
  head: ({ loaderData }) => {
    const locale = loaderData?.locale || "en";
    const bare = loaderData?.bare || "/";
    const m = loaderData?.m || en;
    const isGuide = bare === "/guides" || bare.startsWith("/guides/");
    let title = m.metaTitle;
    let desc = m.metaDesc;
    if (bare.startsWith("/tools/")) {
      const it = bySlug.get(bare.slice("/tools/".length));
      if (it) { title = `${it.name} Pricing (2026) · ${m.brandName}`; desc = it.desc; }
    } else if (bare.startsWith("/compare/")) {
      const cp = COMPARE_PAIRS.find((p) => p.slug === bare.slice("/compare/".length));
      title = cp ? `${cp.title} · ${m.brandName}` : `${m.compareTitle} · ${m.brandName}`;
    } else if (bare === "/compare") title = `${m.compareTitle} · ${m.brandName}`;
    else if (bare.startsWith("/budget/")) {
      const bs = BUDGET_SCENARIOS.find((s) => s.slug === bare.slice("/budget/".length));
      title = bs ? `${bs.title} · ${m.brandName}` : `${m.budgetTitle} · ${m.brandName}`;
    } else if (bare === "/budget") title = `${m.budgetTitle} · ${m.brandName}`;
    else if (bare.startsWith("/guides/")) {
      const g = GUIDES.find((x) => x.slug === bare.slice("/guides/".length));
      if (g) { title = `${g.title} · ${m.brandName}`; desc = g.summary; }
    } else if (bare === "/guides") title = `${m.guidesTitle} · ${m.brandName}`;
    else if (bare === "/pricing") title = `${m.pricingTitle} · ${m.brandName}`;
    else if (bare === "/export") title = `${m.exportTitle} · ${m.brandName}`;
    else if (bare === "/submit") title = `${m.submitTitle} · ${m.brandName}`;
    else if (bare === "/account") title = `${m.accountTitle} · ${m.brandName}`;
    return buildNoImageSeoHead({ origin: PROD_ORIGIN, pathname: bare, locale, title, description: desc, ogType: bare.startsWith("/guides/") ? "article" : "website", enabledLocales: isGuide ? BILINGUAL_ONLY_LOCALES : undefined });
  },
  component: () => {
    const { raw, locale, bare, m } = Route.useLoaderData();
    let body = <DirectoryView locale={locale} m={m} />;
    if (bare.startsWith("/tools/")) body = <ToolDetailView slug={bare.slice("/tools/".length)} locale={locale} m={m} />;
    else if (bare === "/compare") body = <CompareView locale={locale} m={m} />;
    else if (bare.startsWith("/compare/")) body = <CompareView pairSlug={bare.slice("/compare/".length)} locale={locale} m={m} />;
    else if (bare === "/budget") body = <BudgetView locale={locale} m={m} />;
    else if (bare.startsWith("/budget/")) body = <BudgetView scenarioSlug={bare.slice("/budget/".length)} locale={locale} m={m} />;
    else if (bare === "/guides") body = <GuidesIndexView locale={locale} m={m} />;
    else if (bare.startsWith("/guides/")) body = <GuideArticleView slug={bare.slice("/guides/".length)} locale={locale} m={m} />;
    else if (bare === "/pricing") body = <PricingView locale={locale} m={m} />;
    else if (bare === "/export") body = <ExportView locale={locale} m={m} />;
    else if (bare === "/submit") body = <SubmitView locale={locale} m={m} />;
    else if (bare === "/account") body = <AccountView locale={locale} m={m} />;
    else if (bare === "/privacy" || bare === "/terms" || bare === "/refund" || bare === "/media-credits") body = <InfoView kind={bare.slice(1) as "privacy" | "terms" | "refund" | "media-credits"} locale={locale} m={m} />;
    return <SiteShell locale={locale} m={m} activePath={raw}>{body}</SiteShell>;
  },
});
