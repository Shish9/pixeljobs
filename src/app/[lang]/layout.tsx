import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Archivo, Noto_Kufi_Arabic, Vazirmatn } from "next/font/google";
import "../globals.css";
import { isLocale, localeMeta, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getSiteUrl } from "@/lib/supabase/env";
import { THEME_COLOR, themeInitScript } from "@/lib/theme";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

// Latin: Archivo, a variable font with a width axis (headlines use the narrow end).
const archivo = Archivo({
  subsets: ["latin"],
  weight: "variable",
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

// Arabic script (Arabic, Sorani, Badini). Vazirmatn for text, Noto Kufi Arabic 800 for headlines; both cover the
// Kurdish letters ڕ ڵ ۆ ێ ە ڤ. `preload: false`: the files are fetched only when a page contains Arabic-script
// characters (unicode-range), so English pages never download them.
const vazirmatn = Vazirmatn({
  subsets: ["arabic"],
  weight: "variable",
  variable: "--font-vazirmatn",
  display: "swap",
  preload: false,
});
const kufi = Noto_Kufi_Arabic({
  subsets: ["arabic"],
  weight: ["800"],
  variable: "--font-kufi",
  display: "swap",
  preload: false,
});

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return {
    metadataBase: new URL(getSiteUrl()),
    title: { default: dict.meta.title, template: `%s · ${dict.meta.siteName}` },
    description: dict.meta.description,
    alternates: {
      canonical: `/${lang}`,
      languages: Object.fromEntries(locales.map((l) => [localeMeta[l].htmlLang, `/${l}`])),
    },
    openGraph: { siteName: dict.meta.siteName, title: dict.meta.title, description: dict.meta.description, type: "website" },
  };
}

// The theme-color <meta> is rendered in the layout below: the toggle changes it with the theme.
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default async function LocaleLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const { dir, htmlLang } = localeMeta[lang];

  // suppressHydrationWarning on <html>: the inline script sets data-theme and the theme colour before React hydrates.
  return (
    <html lang={htmlLang} dir={dir} className={`${archivo.variable} ${vazirmatn.variable} ${kufi.variable}`} suppressHydrationWarning>
      <head>
        <meta name="theme-color" content={THEME_COLOR.light} />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-dvh flex-col pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
        >
          {dict.common.skipToContent}
        </a>
        <SiteHeader locale={lang} dict={dict} />
        <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <SiteFooter locale={lang} dict={dict} />
      </body>
    </html>
  );
}
