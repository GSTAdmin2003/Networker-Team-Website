import { readFileSync } from "node:fs";
import { join } from "node:path";

// Issue #1175: white text on the brand gradient (and brand green on white)
// must reach WCAG AA 4.5:1 at every stop.
const root = join(__dirname, "..", "..");
const read = (p: string) => readFileSync(join(root, p), "utf8");
const globals = read("app/globals.css");

function token(name: string): string {
  const m = globals.match(new RegExp(`--${name}:\\s*([^;]+);`));
  if (!m) throw new Error(`token --${name} not found`);
  return m[1].trim();
}

function hex(value: string): string {
  const v = value.match(/^var\(--([\w-]+)\)$/);
  return v ? hex(token(v[1])) : value;
}

function luminance(h: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const contrastOnWhite = (h: string) => 1.05 / (luminance(h) + 0.05);

function gradientStops(name: string): string[] {
  return [...token(name).matchAll(/(var\(--[\w-]+\)|#[0-9a-fA-F]{6})\s+\d+%/g)].map((m) => hex(m[1]));
}

function rule(css: string, selector: string): string {
  const i = css.indexOf(`${selector} {`);
  if (i < 0) throw new Error(`${selector} not found`);
  return css.slice(i, css.indexOf("}", i));
}

describe("brand colours behind or as text", () => {
  it("text-safe gradient stops all reach 4.5:1 against white", () => {
    const stops = gradientStops("brand-gradient-text");
    expect(stops.length).toBeGreaterThanOrEqual(2);
    for (const s of stops) expect(contrastOnWhite(s)).toBeGreaterThanOrEqual(4.5);
    expect(contrastOnWhite(hex(token("brand-green-text")))).toBeGreaterThanOrEqual(4.5);
  });

  it.each([
    ["app/globals.css", ".btn-primary", "background: var(--brand-gradient-text)"],
    ["components/Header/Header.module.css", ".langActive:hover", "background: var(--brand-gradient-text)"],
    ["components/Header/Header.module.css", ".brandSubtitle", "background: var(--brand-gradient-text)"],
    ["components/LegalPage/LegalPage.module.css", ".brandSubtitle", "color: var(--brand-green-text)"],
    // #1181: hover/active text and icons on light backgrounds, and the Hero phone tile
    ["components/Header/Header.module.css", ".servicesList a svg", "color: var(--brand-green-text)"],
    ["components/Header/Header.module.css", ".langPill:hover", "color: var(--brand-green-text)"],
    ["components/Hero/Hero.module.css", ".channel:hover .chevron", "color: var(--brand-green-text)"],
    ["components/Hero/Hero.module.css", ".address svg", "color: var(--brand-green-text)"],
    ["components/Hero/Hero.module.css", ".phone", "background: var(--brand-gradient-text)"],
    ["components/Services/Services.module.css", ".icon", "color: var(--brand-green-text)"],
    ["components/Contact/Contact.module.css", ".details dt svg", "color: var(--brand-green-text)"],
  ])("%s %s uses the text-safe brand colour", (file, selector, decl) => {
    expect(rule(read(file), selector)).toContain(decl);
  });
});
