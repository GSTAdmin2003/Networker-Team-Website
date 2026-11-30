import type { MetadataRoute } from "next";
import { localePath, locales } from "@/lib/i18n/config";
import { legalPages, siteUrl } from "@/lib/site";

const base = siteUrl.replace(/\/+$/, "");

/** Every page in every locale, with the same hreflang set as the page metadata. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", ...legalPages.map((page) => `/${page}`)];
  return paths.flatMap((path) => {
    const languages: Record<string, string> = Object.fromEntries(
      locales.map((l) => [l, base + localePath(l, path)]),
    );
    languages["x-default"] = base + localePath("ka", path);
    return locales.map((locale) => ({
      url: base + localePath(locale, path),
      changeFrequency: "monthly" as const,
      priority: path ? 0.3 : 1,
      alternates: { languages },
    }));
  });
}
