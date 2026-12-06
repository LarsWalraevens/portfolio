import useTranslation from "next-translate/useTranslation";
import Head from "next/head";
import i18n from "../../../i18n.json";

/** The one canonical host: lwrs.be and larswalraevens.be both redirect here. */
export const SITE_URL = "https://www.lwrs.be";
/** Short brand used as the site name (og:site_name, WebSite JSON-LD); page titles carry the full name. */
export const SITE_NAME = "lwrs";
export const BRAND = "Lars Walraevens (lwrs)";

const OG_LOCALES: Record<string, string> = { nl: "nl_BE", en: "en_US" };

/** Absolute URL of `path` in `locale`. The default locale (nl) has no prefix. */
export const localeUrl = (locale: string, path: string) => {
    const prefix = locale === i18n.defaultLocale ? "" : `/${locale}`;
    const rest = path === "/" ? "" : path;
    return `${SITE_URL}${`${prefix}${rest}` || "/"}`;
};

/** Plain-text, search-snippet-sized version of a (possibly HTML) string. */
export const toMetaDescription = (html: string, max = 155) => {
    const text = html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
    if (text.length <= max) { return text; }
    const cut = text.slice(0, max - 1);
    const lastSpace = cut.lastIndexOf(" ");
    return `${lastSpace > 0 ? cut.slice(0, lastSpace) : cut}…`;
};

interface SeoProps {
    title: string;
    description: string;
    /** Locale-less path of the page, e.g. "/" or "/projects/sethub". */
    path: string;
    children?: React.ReactNode;
}

/** Per-page title, description, canonical, hreflang alternates and Open Graph / Twitter tags. */
export default function Seo({ title, description, path, children }: SeoProps) {
    const { lang } = useTranslation();
    const url = localeUrl(lang, path);

    return <Head>
        <title>{title}</title>
        <meta key="description" name="description" content={description} />
        <link key="canonical" rel="canonical" href={url} />
        {i18n.locales.map((locale) =>
            <link key={`alternate-${locale}`} rel="alternate" hrefLang={locale} href={localeUrl(locale, path)} />
        )}
        <link key="alternate-x-default" rel="alternate" hrefLang="x-default" href={localeUrl(i18n.defaultLocale, path)} />

        <meta key="og:title" property="og:title" content={title} />
        <meta key="og:description" property="og:description" content={description} />
        <meta key="og:url" property="og:url" content={url} />
        <meta key="og:site_name" property="og:site_name" content={SITE_NAME} />
        <meta key="og:locale" property="og:locale" content={OG_LOCALES[lang] || OG_LOCALES[i18n.defaultLocale]} />
        {i18n.locales.filter((locale) => locale !== lang).map((locale) =>
            <meta key={`og:locale:alternate-${locale}`} property="og:locale:alternate" content={OG_LOCALES[locale]} />
        )}
        <meta key="twitter:title" name="twitter:title" content={title} />
        <meta key="twitter:description" name="twitter:description" content={description} />
        {children}
    </Head>;
}
