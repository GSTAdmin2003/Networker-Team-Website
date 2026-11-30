import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { NotFoundPage } from "@/components/NotFound/NotFoundPage";
import { SkipLink } from "@/components/SkipLink/SkipLink";
import { getDictionary } from "@/lib/i18n";
import { locales } from "@/lib/i18n/config";

describe("SkipLink", () => {
  it.each(locales)("is the first Tab stop and targets <main id=\"top\"> in %s", async (locale) => {
    const label = getDictionary(locale).a11y.skipToContent;
    render(
      <>
        <SkipLink label={label} />
        <NotFoundPage locale={locale} />
      </>,
    );
    await userEvent.tab();
    const link = screen.getByRole("link", { name: label });
    expect(link).toHaveFocus();
    expect(link).toHaveAttribute("href", "#top");
    const main = document.getElementById("top")!;
    expect(main.tagName).toBe("MAIN");
    // Focusable so following the link moves focus into main.
    expect(main).toHaveAttribute("tabindex", "-1");
  });
});
