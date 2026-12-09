import { describe, expect, it, vi } from "vitest";
import robots from "../robots";
import sitemap from "../sitemap";

vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/root-params", () => ({ locale: async () => "en" }));
vi.mock("@/app/fonts", () => ({ fontVariables: "" }));

const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

describe("sitemap", () => {
  it("lists home and legal pages in every locale", () => {
    expect(sitemap().map((e) => e.url.replace(base, ""))).toEqual([
      "/", "/en", "/ru",
      "/privacy", "/en/privacy", "/ru/privacy",
      "/terms", "/en/terms", "/ru/terms",
    ]);
  });

  it("gives each entry hreflang alternates with x-default = ka", () => {
    const entry = sitemap().find((e) => e.url === `${base}/en/terms`);
    expect(entry?.alternates?.languages).toEqual({
      ka: `${base}/terms`,
      en: `${base}/en/terms`,
      ru: `${base}/ru/terms`,
      "x-default": `${base}/terms`,
    });
  });
});

describe("robots", () => {
  it("allows all and points to the sitemap", () => {
    expect(robots()).toEqual({
      rules: { userAgent: "*", allow: "/" },
      sitemap: `${base}/sitemap.xml`,
    });
  });
});

describe("asset cache headers", () => {
  it("gives /images/* and every app icon the same 1-week Cache-Control", async () => {
    const { default: config } = await import("../../next.config");
    const rules = await config.headers!();
    const cache = (source: string) =>
      rules.find((r) => r.source === source)?.headers.find((h) => h.key === "Cache-Control")?.value;
    const week = "public, max-age=604800, stale-while-revalidate=86400";
    for (const source of ["/images/:path*", "/icon.png", "/apple-icon.png", "/favicon.ico"]) {
      expect(cache(source), source).toBe(week);
    }
  });
});

// Next.js already emits <meta name="robots" content="noindex"> on every 404,
// so the not-found metadata must not add a second one.
describe("404 metadata", () => {
  it.each(["../global-not-found", "../[locale]/not-found"])("%s sets no robots", async (path) => {
    const { generateMetadata } = await import(path);
    const metadata = await generateMetadata();
    expect(metadata.title).toMatch(/^404 — /);
    expect(metadata).not.toHaveProperty("robots");
  });
});
