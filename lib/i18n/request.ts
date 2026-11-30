import { defaultLocale, isLocale, type Locale } from "./config";

/** Request header carrying the locale of the requested path (set in proxy.ts). */
export const LOCALE_HEADER = "x-networker-locale";

/** Locale a path belongs to: its first segment if that is a locale, else the default. */
export function localeFromPath(pathname: string): Locale {
  const first = pathname.split("/")[1] ?? "";
  return isLocale(first) ? first : defaultLocale;
}
