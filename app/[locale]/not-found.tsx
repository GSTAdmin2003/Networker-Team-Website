import type { Metadata } from "next";
import { locale as rootLocale } from "next/root-params";
import { NotFoundPage } from "@/components/NotFound/NotFoundPage";
import { getDictionary } from "@/lib/i18n";
import { defaultLocale, isLocale, type Locale } from "@/lib/i18n/config";

// Rendered when a page under a locale calls notFound(). It gets no params,
// so the locale comes from next/root-params. (Unmatched URLs are served by
// app/global-not-found.tsx instead.)
async function currentLocale(): Promise<Locale> {
  const locale = await rootLocale();
  return locale && isLocale(locale) ? locale : defaultLocale;
}

export async function generateMetadata(): Promise<Metadata> {
  const dict = getDictionary(await currentLocale());
  // No `robots` here: Next.js already emits noindex on 404 responses.
  return { title: `404 — ${dict.notFound.title}` };
}

export default async function NotFound() {
  return <NotFoundPage locale={await currentLocale()} />;
}
