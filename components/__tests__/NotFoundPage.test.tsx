import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NotFoundPage } from "@/components/NotFound/NotFoundPage";
import { getDictionary } from "@/lib/i18n";
import { localePath, locales } from "@/lib/i18n/config";

describe("NotFoundPage", () => {
  it.each(locales)("renders inside the site header and footer in %s", (locale) => {
    const { container } = render(<NotFoundPage locale={locale} />);
    expect(container.querySelector("header")).not.toBeNull();
    expect(container.querySelector("footer")).not.toBeNull();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      getDictionary(locale).notFound.title,
    );
  });

  it.each(locales)("uses only the %s dictionary and links to its home", (locale) => {
    const dict = getDictionary(locale);
    const { container } = render(<NotFoundPage locale={locale} />);
    const main = container.querySelector("main")!;
    expect(main).toHaveTextContent(dict.notFound.body);
    const back = screen.getByRole("link", { name: dict.notFound.back });
    expect(back).toHaveAttribute("href", localePath(locale));
    for (const other of locales.filter((l) => l !== locale)) {
      expect(main).not.toHaveTextContent(getDictionary(other).notFound.body);
    }
  });

  it.each(locales)("marks no header nav item as current in %s", (locale) => {
    const { container } = render(<NotFoundPage locale={locale} />);
    expect(container.querySelector('header [aria-current="location"]')).toBeNull();
    expect(container.querySelector("header .active")).toBeNull();
  });

  it("points the header's section links at the locale's home page", () => {
    const dict = getDictionary("ru");
    const { container } = render(<NotFoundPage locale="ru" />);
    const nav = container.querySelector("header nav#mainNav")!;
    const about = Array.from(nav.querySelectorAll("a")).find(
      (a) => a.textContent === dict.nav.about,
    );
    expect(about).toHaveAttribute("href", "/ru#about");
  });
});
