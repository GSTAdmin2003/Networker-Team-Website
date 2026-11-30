import { describe, expect, it } from "vitest";
import robots from "../robots";
import sitemap from "../sitemap";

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
