import { brand, company, contacts, siteUrl } from "@/lib/site";

/** Schema.org Organization for the site, built only from the data in `lib/site.ts`. */
export function organizationJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: brand.title,
    url: siteUrl,
    logo: new URL("/images/logo-main.webp", siteUrl).href,
    identifier: company.id,
    email: contacts.email.href.replace(/^mailto:/, ""),
    telephone: contacts.phone.href.replace(/^tel:/, ""),
    contactPoint: [contacts.phone, contacts.phone2].map((phone) => ({
      "@type": "ContactPoint",
      telephone: phone.href.replace(/^tel:/, ""),
      email: contacts.email.href.replace(/^mailto:/, ""),
      contactType: "customer service",
    })),
    sameAs: [contacts.instagram, contacts.facebook, contacts.linkedin],
  };
}

/** Serialises JSON-LD for an inline `<script>`; `<` is escaped so the payload can't close the tag. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
