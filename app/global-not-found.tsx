import type { Metadata } from "next";
import { headers } from "next/headers";
import { fontVariables } from "@/app/fonts";
import { NotFoundPage } from "@/components/NotFound/NotFoundPage";
import { SkipLink } from "@/components/SkipLink/SkipLink";
import { getDictionary } from "@/lib/i18n";
import { defaultLocale, isLocale, type Locale } from "@/lib/i18n/config";
import { LOCALE_HEADER } from "@/lib/i18n/request";
import "./globals.css";

// Rendered for every URL that matches no route (e.g. /missing, /ru/missing).
// It bypasses the [locale] root layout, so it is a complete document of its
// own; the locale comes from the header proxy.ts sets from the path.
async function requestLocale(): Promise<Locale> {
  const locale = (await headers()).get(LOCALE_HEADER) ?? "";
  return isLocale(locale) ? locale : defaultLocale;
}

export async function generateMetadata(): Promise<Metadata> {
  const dict = getDictionary(await requestLocale());
  // No `robots` here: Next.js already emits noindex on 404 responses.
  return { title: `404 — ${dict.notFound.title}` };
}

export default async function GlobalNotFound() {
  const locale = await requestLocale();
  return (
    <html lang={locale} className={fontVariables}>
      <body>
        <SkipLink label={getDictionary(locale).a11y.skipToContent} />
        <NotFoundPage locale={locale} />
      </body>
    </html>
  );
}
