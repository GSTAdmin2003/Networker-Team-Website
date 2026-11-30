import { describe, expect, it } from "vitest";
import { organizationJsonLd, serializeJsonLd } from "@/lib/structuredData";
import { contacts, siteUrl } from "@/lib/site";

describe("organizationJsonLd", () => {
  it("serialises to valid JSON-LD built from lib/site.ts", () => {
    const parsed = JSON.parse(serializeJsonLd(organizationJsonLd()));
    expect(parsed["@context"]).toBe("https://schema.org");
    expect(parsed["@type"]).toBe("Organization");
    expect(parsed.name).toBe("NETWORKER");
    expect(parsed.url).toBe(siteUrl);
    expect(parsed.logo).toBe(new URL("/images/logo-main.webp", siteUrl).href);
    expect(parsed.email).toBe("info@networkerteam.ge");
    expect(parsed.telephone).toBe("+995597147210");
    expect(parsed.contactPoint.map((c: { telephone: string }) => c.telephone)).toEqual([
      "+995597147210",
      "+995551529399",
    ]);
    expect(parsed.sameAs).toEqual([contacts.instagram, contacts.facebook, contacts.linkedin]);
    expect(parsed).not.toHaveProperty("address");
  });

  it("escapes < so the payload cannot close the script tag", () => {
    const out = serializeJsonLd({ x: "</script><script>alert(1)</script>" });
    expect(out).not.toContain("<");
    expect(JSON.parse(out).x).toBe("</script><script>alert(1)</script>");
  });
});
