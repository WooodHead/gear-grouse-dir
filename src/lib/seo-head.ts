import {
  buildMultilingualHeadLinks,
  buildMultilingualOgMeta,
  SUPPORTED_LOCALES,
  type SiteLocale,
} from "./i18n-prefix-seo";

export function buildNoImageSeoHead(opts: {
  origin: string;
  pathname: string;
  locale: SiteLocale;
  title: string;
  description: string;
  ogType?: "website" | "article";
  enabledLocales?: readonly SiteLocale[];
}) {
  const enabledLocales = opts.enabledLocales ?? SUPPORTED_LOCALES;
  return {
    meta: [
      { title: opts.title },
      { name: "description", content: opts.description },
      { property: "og:type", content: opts.ogType || "website" },
      { property: "og:title", content: opts.title },
      { property: "og:description", content: opts.description },
      ...buildMultilingualOgMeta(opts.origin, opts.pathname, opts.locale, enabledLocales),
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: opts.title },
      { name: "twitter:description", content: opts.description },
    ],
    links: buildMultilingualHeadLinks(opts.origin, opts.pathname, opts.locale, enabledLocales),
  };
}
