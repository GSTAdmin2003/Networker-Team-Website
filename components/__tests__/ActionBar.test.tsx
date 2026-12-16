import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ActionBar } from "@/components/ActionBar/ActionBar";
import { getDictionary } from "@/lib/i18n";

const dict = getDictionary("ka");

describe("ActionBar", () => {
  it("offers call and WhatsApp", () => {
    render(<ActionBar dict={dict} />);
    expect(screen.getByRole("link", { name: dict.actionBar.call })).toHaveAttribute(
      "href",
      "tel:+995597147210",
    );
    const wa = screen.getByRole("link", { name: dict.actionBar.whatsapp });
    expect(new URL(wa.getAttribute("href")!).searchParams.get("text")).toBe(dict.whatsapp.greeting);
    expect(wa).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("marks itself so globals.css reserves bottom room only where it renders", () => {
    const { container } = render(<ActionBar dict={dict} />);
    expect(container.querySelector("nav[data-action-bar]")).not.toBeNull();
    const css = readFileSync("app/globals.css", "utf8");
    expect(css).toMatch(/body:has\(\[data-action-bar\]\)\s*\{\s*padding-bottom: var\(--action-bar-height\)/);
    expect(css).toMatch(/html:has\(\[data-action-bar\]\)\s*\{\s*scroll-padding-bottom/);
    expect(css).not.toMatch(/(^|\n)\s*body\s*\{\s*padding-bottom: var\(--action-bar-height\)/);
  });
});

// #1174: white text/icons on WhatsApp green must meet WCAG contrast
// (4.5:1 for the ActionBar CTA text, 3:1 for the white icons elsewhere).
describe("WhatsApp green contrast with white", () => {
  const luminance = (hex: string) => {
    const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const [r, g, b] = c.map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrastWithWhite = (hex: string) => 1.05 / (luminance(hex) + 0.05);
  const whatsappColors = (file: string, prop: string) => {
    const css = readFileSync(join(process.cwd(), file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    const block = css.match(/\n\.whatsapp \{([^}]*)\}/)![1];
    const decl = block.split(";").find((d) => d.trim().startsWith(prop))!;
    return decl.match(/#[0-9a-f]{6}/gi)!;
  };

  it.each([
    ["components/ActionBar/ActionBar.module.css", "background", 4.5],
    ["components/Hero/Hero.module.css", "background", 3],
    ["components/Header/Header.module.css", "background", 3],
    ["components/Contact/Contact.module.css", "--tile-color", 3],
  ])("%s", (file, prop, min) => {
    for (const hex of whatsappColors(file, prop)) {
      expect(contrastWithWhite(hex)).toBeGreaterThanOrEqual(min);
    }
  });
});
