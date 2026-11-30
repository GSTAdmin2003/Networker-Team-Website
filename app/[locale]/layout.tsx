import { notFound } from "next/navigation";
import { fontVariables } from "@/app/fonts";
import { SkipLink } from "@/components/SkipLink/SkipLink";
import { getDictionary } from "@/lib/i18n";
import { isLocale, locales } from "@/lib/i18n/config";
import { organizationJsonLd, serializeJsonLd } from "@/lib/structuredData";
import "../globals.css";

// Only the three supported locales exist; everything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function RootLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <html lang={locale} className={fontVariables}>
      <body>
        <SkipLink label={getDictionary(locale).a11y.skipToContent} />
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(organizationJsonLd()) }}
        />
      </body>
    </html>
  );
}
