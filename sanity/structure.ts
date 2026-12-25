import type { StructureResolver } from "sanity/structure";

// Homepage, Our Story, and Site Settings are singletons — pin one
// editable item each instead of a list the owner could accidentally
// create duplicates of.
export const structure: StructureResolver = (S) =>
  S.list()
    .title("Content")
    .items([
      S.listItem()
        .title("Homepage")
        .child(S.document().schemaType("homepage").documentId("homepage")),
      S.listItem()
        .title("Our Story")
        .child(S.document().schemaType("ourStory").documentId("ourStory")),
      S.listItem()
        .title("Site Settings")
        .child(
          S.document().schemaType("siteSettings").documentId("siteSettings"),
        ),
      S.divider(),
      // "Product Categories" added 31 Aug 2026 (owner: "crew neck,
      // v-neck, polo... product cards need to be editable, specs need
      // to be editable, all the images... need to be editable") —
      // reverses the 25 Aug "fully locked, not Sanity-editable" call
      // this list used to note here (see productCategoryType.ts's own
      // comment for the full reversal). Ordered by each document's own
      // `order` field — `S.documentTypeListItem` alone sorts
      // alphabetically by default, which would scramble the intended
      // grid sequence (knit tees, then Woven Shirt, then Sweatshirt).
      S.listItem()
        .title("Product Categories")
        .child(
          S.documentTypeList("productCategory")
            .title("Product Categories")
            .defaultOrdering([{ field: "order", direction: "asc" }]),
        ),
      S.divider(),
      // Title label fixed to match the Blog page's own naming, 31 Aug
      // 2026 (owner, looking at Studio: "why does it still say
      // articles, not very clear") — the individual document type
      // itself was already relabeled "Blog Post" (see articleType.ts's
      // own comment), but this sidebar LIST label was missed in that
      // same pass — the schema `name` stays `article` either way (no
      // data migration needed), only Studio-facing labels change.
      S.documentTypeListItem("article").title("Blog"),
      S.divider(),
      // "Testimonials" added 3 Sep 2026 (owner: "let's do testimonials
      // section") — same repeatable-list-with-custom-order pattern as
      // Product Categories above (`S.documentTypeList`, not the plain
      // alphabetical `S.documentTypeListItem` Blog uses, since display
      // order here is deliberate, not alphabetical-by-author-name).
      // Hidden from visitors until Site Settings → "Show Testimonials
      // on Home" is switched on — see siteSettingsType.ts.
      S.listItem()
        .title("Testimonials")
        .child(
          S.documentTypeList("testimonial")
            .title("Testimonials")
            .defaultOrdering([{ field: "order", direction: "asc" }]),
        ),
      // "Certifications" added 4 Sep 2026 (owner: "let's build the
      // certifications section") — same repeatable-list-with-custom-
      // order pattern as Testimonials/Product Categories above. Hidden
      // from visitors until Site Settings → "Show Certifications on
      // Home" is switched on — see siteSettingsType.ts.
      S.listItem()
        .title("Registrations & memberships")
        .child(
          S.documentTypeList("certification")
            .title("Registrations & memberships")
            .defaultOrdering([{ field: "order", direction: "asc" }]),
        ),
      // "Customers" added 4 Sep 2026 (owner: "let's move to brand
      // section," then, mid-conversation, corrected the underlying
      // concept from "brands" to "customers" — see customerType.ts's
      // own comment) — same repeatable-list-with-custom-order pattern
      // as Testimonials/Certifications above. Hidden from visitors
      // until Site Settings → "Show Trusted By on Home" is switched
      // on — see siteSettingsType.ts. Studio label is "Customers"
      // (the underlying entity), not "Trusted By" (the page's own
      // section label) — those are two different things, see
      // TrustedBySection.tsx's own comment.
      S.listItem()
        .title("Customers")
        .child(
          S.documentTypeList("customer")
            .title("Customers")
            .defaultOrdering([{ field: "order", direction: "asc" }]),
        ),
      S.divider(),
      // "Custom Section Media" and "Catalog" added 31 Aug 2026, same
      // pass as Product Categories above — see each schema's own file
      // for what it covers.
      S.listItem()
        .title("Custom Section Media")
        .child(
          S.document().schemaType("customSectionMedia").documentId("customSectionMedia"),
        ),
      S.listItem()
        .title("Catalog")
        .child(S.document().schemaType("catalog").documentId("catalog")),
      S.divider(),
      // Copy singletons, 1 Sep 2026 (owner: "make everything editable")
      // — one per section, paired with that section's existing media
      // singleton where one exists (Custom Section, Our Story). See
      // each schema's own file for exactly what it covers.
      S.listItem()
        .title("Custom Section — Copy")
        .child(
          S.document().schemaType("customSectionCopy").documentId("customSectionCopy"),
        ),
      S.listItem()
        .title("Supply Section — Copy")
        .child(
          S.document().schemaType("supplySectionCopy").documentId("supplySectionCopy"),
        ),
      S.listItem()
        .title("Long Run Section — Copy")
        .child(
          S.document().schemaType("longRunSectionCopy").documentId("longRunSectionCopy"),
        ),
      S.listItem()
        .title("CTA Nudge — Copy")
        .child(S.document().schemaType("ctaNudgeCopy").documentId("ctaNudgeCopy")),
      S.listItem()
        .title("Our Story — Copy")
        .child(S.document().schemaType("ourStoryCopy").documentId("ourStoryCopy")),
    ]);
