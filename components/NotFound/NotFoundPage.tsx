import Link from "next/link";
import { ActionBar } from "@/components/ActionBar/ActionBar";
import { Footer } from "@/components/Footer/Footer";
import { Header } from "@/components/Header/Header";
import { getDictionary, toHeaderDictionary } from "@/lib/i18n";
import { localePath, type Locale } from "@/lib/i18n/config";

/** The 404 page inside the site chrome, entirely in one locale. */
export function NotFoundPage({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const home = localePath(locale);
  return (
    <>
      <Header locale={locale} dict={toHeaderDictionary(dict)} home={home} />
      <main id="top" tabIndex={-1} className="not-found">
        <p className="not-found-code" aria-hidden>
          404
        </p>
        <h1>{dict.notFound.title}</h1>
        <p>{dict.notFound.body}</p>
        <Link href={home} className="btn-primary">
          {dict.notFound.back}
        </Link>
      </main>
      <Footer dict={dict} locale={locale} home={home} />
      <ActionBar dict={dict} />
    </>
  );
}
