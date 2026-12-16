import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Issue #1177: the global :focus-visible ring (brand blue) is ~2:1 on dark
// surfaces, so dark sections override its colour. #204579 = hero gradient end
// under the 22% brand-blue radial glow (its lightest point).
const css = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
const white = "#ffffff";

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
function focusRingColor(source: string, selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const rule = source.match(new RegExp(`${escaped}\\s*\\{([^}]*)\\}`));
  const value = rule?.[1].match(/outline-color:\s*([^;]+);/)?.[1].trim();
  return value === "var(--white)" ? white : value;
}

describe("focus ring on dark surfaces", () => {
  it.each([
    ["Hero copy", "../Hero/Hero.module.css", ".copy :focus-visible", ["#0b192c", "#1e3d59", "#204579"]],
    ["Footer", "../Footer/Footer.module.css", ".footer :focus-visible", ["#0b192c"]],
  ])("%s ring has >=3:1 contrast against its background", (_, file, selector, bgs) => {
    const color = focusRingColor(css(file), selector);
    expect(color).toBeDefined();
    for (const bg of bgs) expect(contrast(color!, bg)).toBeGreaterThanOrEqual(3);
  });
});
