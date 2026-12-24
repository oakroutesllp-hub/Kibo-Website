import { HeroVideo } from "@/components/HeroVideo";
import Image from "next/image";
import Link from "next/link";
import { MediaCarousel } from "@/components/MediaCarousel";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import type { HomepageContent } from "@/lib/content";

// **No lazy-mount here, unlike Our Story's 3 MediaCarousel call sites**
// (see `LazyMount.tsx`) — Hero is the very first thing on the page, so
// an IntersectionObserver watching it would just fire immediately on
// load anyway, adding a placeholder-swap step for zero real deferral.
// The lazy-mount treatment only pays off for content genuinely below
// the fold.

// Website Architecture §01 HERO, rebuilt taller/more immersive per
// KIBO_Brand_and_Copy_Direction.md "Hero height & top nav treatment"
// (resolved 25 Aug 2026) — supersedes the earlier stacked "text block,
// then media block below it" layout.
//
// Full-bleed: media fills the entire section as an absolute background
// layer; text overlays directly on top of it, rather than sitting in its
// own band above the media. The nav (see Nav.tsx) floats transparently
// over this same section — a light top-to-middle scrim keeps both the
// nav and the heading/subheading legible over the photo, without
// depending on a light/reversed logo variant that doesn't exist (a dark
// scrim + light text would need one; this doesn't).
//
// `dvh` not `100vh` (per the doc's explicit technical note): raw `100vh`
// jumps as mobile Safari's address bar shows/hides; `dvh` tracks the
// real visible area instead.
//
// Text content is padded from the top enough to clear the fixed nav
// (~89px, see Nav.tsx) — re-measure and adjust `pt-28`/`sm:pt-32` below
// if Nav's height changes.
export function Hero({
  content,
  carouselSeconds,
}: {
  content: HomepageContent;
  carouselSeconds?: number;
}) {
  return (
    <section id="hero" className="relative flex flex-col bg-background h-[calc(100dvh-var(--nav-h,2.9rem))] min-h-[32rem] w-full overflow-hidden sm:h-[calc(100dvh-var(--nav-h,3.7rem))]">
      {/* The nav sits in normal flow above this section, so the hero is one
          screen minus the nav (--nav-h, set by Nav.tsx) and the media fills
          it from the top. Offsetting the media by --nav-h as well left a
          white gap (22 Dec 2026, owner). */}
      {/* 24 Dec 2026, owner: on phones the white fade "takes away from the
          details of the apparel", so the picture ends cleanly and the text
          sits on white below it. Computers keep the fade until the wider
          cover pictures arrive. */}
      <div className="relative min-h-0 flex-1 sm:absolute sm:inset-0">
        {content.heroMedia?.type === "video" ? (
          <HeroVideo
            src={content.heroMedia.url}
            phoneAnimation={content.heroMedia.phoneAnimation}
            poster={content.heroMedia.poster ?? undefined}
            aria-label={content.heroMedia.alt || undefined}
            // `object-top` (20 Dec 2026, owner: "the head is getting cut"):
            // on wide screens `object-cover` trims the video's top and
            // bottom to fill the box; anchoring to the top means any
            // trimming happens at the bottom (under the white fade)
            // instead of slicing off the models' heads.
            className="hero-video h-full w-full object-cover object-top"
          />
        ) : content.heroMedia?.type === "carousel" ? (
          <MediaCarousel images={content.heroMedia.images} sizes="100vw" intervalSeconds={carouselSeconds} />
        ) : content.heroMedia?.type === "image" ? (
          // `sizes="100vw"` (2 Sep 2026, performance pass — owner:
          // "lazy loading or other techniques... better this
          // [Lighthouse] rating") — every `fill` image site-wide was
          // missing an explicit `sizes` prop, which makes Next.js
          // default to `sizes="100vw"` and always request the largest
          // responsive variant regardless of the image's actual
          // rendered size. Hero genuinely IS full-viewport-width, so
          // `100vw` is correct here — made explicit rather than
          // relying on the (correct, in this one case) default, same
          // as every other `fill` image in this pass.
          <Image
            src={content.heroMedia.url}
            alt={content.heroMedia.alt}
            fill
            sizes="100vw"
            className="object-cover"
            priority
          />
        ) : (
          <MediaPlaceholder label="Hero video/image placeholder" className="h-full w-full" />
        )}
      </div>

      {/* 20 Dec 2026 (owner): no white overlay at the top any more — the nav
          is a solid band and the video starts beneath it, untouched. White
          only rises from the bottom edge, strong enough that the heading,
          supporting line and button read cleanly over the moving footage. */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 hidden h-[11rem] bg-gradient-to-t from-background via-background/90 via-[68%] to-transparent sm:block"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[1728px] shrink-0 flex-col items-center px-6 pb-[4.75rem] text-center sm:h-full sm:shrink sm:justify-end sm:px-10 sm:pb-2">
        {/* Eyebrow removed (29 Aug 2026, owner: "B2B Apparel Export —
            India to Africa - remove this"). */}
        {/* `text-h1` (40px, 29 Aug 2026) — the one "primary page heading"
            per the owner's revised type scale (font size.png), replacing
            the fluid `text-display` clamp (which maxed at 50.4px). Named
            explicitly as the H1 example in that spec
            ("Men's apparel for African markets"). */}
        {/* `text-h2` (30px) below `sm`, 31 Aug 2026 (owner, testing live
            mobile, comparing it against the nav logo: "bump the logo up
            as compared to 'Men's Apparel for African Market'... reduce
            [this heading] to a smaller text, maybe but only one size
            small as per our template") — one step down from `text-h1`
            (40px) on the site's own named scale; `sm:text-h1` restores
            the original desktop size unchanged. */}
        <h1 className="mt-3 max-w-none whitespace-nowrap text-h3 font-bold text-charcoal sm:text-h2">
          {content.heroHeading}
        </h1>

        {/* `text-h3` (18px) `font-semibold`, 30 Aug 2026 — second bump
            same day (owner: "bump up 'Exported from India', try making
            it bold, try variants"). Offered 3 concrete options (15px
            bold / 18px semibold / 18px bold); owner picked "the next
            size above [text-support/text-body], semi bold" — `text-h3`
            (18px, the next named token up from `text-body`'s 15px) with
            `font-semibold`. Was `text-body text-charcoal/70` (15px,
            regular weight, 70% opacity) from the immediately-prior bump
            earlier the same day; `text-charcoal/70` dropped to full
            `text-charcoal` too — a semibold weight at 70% opacity reads
            muddier than the plain-weight version did, undercutting the
            point of bumping this up for more presence. */}
        <p className="mt-0.5 max-w-xl text-support font-normal text-charcoal/75 sm:text-body">
          {content.heroSubheading}
        </p>

        {/* Sentence case, not uppercase (29 Aug 2026, font case 1.png:
            "'Explore products' → button, sentence case") — was
            all-caps ("EXPLORE PRODUCTS" via `uppercase`) with the label
            typed in title case; both dropped.
            `text-micro` (30 Aug 2026, owner: "I don't want any other
            font sizes floating around" — every size site-wide must come
            from the 8 named tokens) replacing raw `text-xs` — supersedes
            this comment's own earlier "size unchanged" note.
            `text-support` (30 Aug 2026, same-day follow-up, owner: "All
            clickable buttons to have the same font size - same as talk
            to Kibo") — supersedes the `text-micro` bump above; every
            "Talk to KIBO" button uses `text-support`, so this one now
            matches. Hover also changed `hover:bg-sage-green` →
            `hover:bg-green-gray` ("each button if black changes to sage
            green grey when hovered on") — plain Sage Green isn't this
            palette's grey; Green Gray is the token every other black
            button's hover now uses, for consistency.
            `hover:bg-green-gray` → `hover:bg-green-gray-deep` (2 Sep
            2026) — accessibility pass, see globals.css's own comment on
            the new token; same rename applied to every button site-wide.
            Settled on "Variant E" (30 Aug 2026, owner: "Lets go with A
            and E - just like you suggested") — this is the one button
            site-wide that carries an arrow, so it gets A's flat color
            swap plus a small rightward nudge on the arrow; every other
            button (no arrow) just gets plain Variant A, see Nav.tsx's
            own comment. `group` on the `<Link>` lets the arrow span
            react to the link's own hover via `group-hover`. */}
        {/* `mt-6` → `mt-9` (30 Aug 2026, owner, on a screenshot: "shift
            Explore products slightly lower") — nudges the button further
            from the subheading above without touching the subheading's
            own spacing. */}
        {/* `tracking-[0.14em]` → `tracking-[0.16em]` (1 Sep 2026, owner-
            requested site-wide tracking unification — see
            BackToHomeLink.tsx's own comment for the full list of the
            four values this replaces). */}
        <Link
          href="/products"
          className="group mt-2 inline-flex items-center gap-2 rounded-full border border-charcoal bg-background px-4 py-2 text-support font-semibold text-charcoal shadow-sm transition-colors active:bg-charcoal active:text-background sm:border-0 sm:bg-charcoal sm:text-background sm:shadow-none sm:hover:bg-green-gray-deep sm:active:bg-green-gray-deep"
        >
          View products
          {/* Drawn SVG chevron replacing the plain "→" character, 31 Aug
              2026 (owner, testing live: same complaint and same fix as
              BackToHomeLink.tsx's own arrow — "either get rid of it or
              do a chevron there as well" — a bare text arrow renders
              however the font happens to draw it, not as a designed
              icon). Same thin-stroke chevron style as that component
              (and the product gallery's own prev/next arrows), just
              pointed right instead of left. Hover nudge unchanged
              ("Variant E," the one arrow-carrying button on the site —
              see file comment above). */}
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-3 w-3 shrink-0 transition-transform group-hover:translate-x-[3px]"
            aria-hidden="true"
          >
            <polyline points="9 6 15 12 9 18" />
          </svg>
        </Link>
      </div>

      {/* Scroll cue ("Scroll to explore" + bouncing arrow) removed 20 Dec 2026
          (owner: "too busy... I don't know if it serves a real purpose").
          The hero already ends in the "View products" button (label changed from "Explore products" 20 Dec 2026, owner) and the
          page is plainly scrollable; the cue was purely decorative
          (aria-hidden), so no accessibility is lost. */}
    </section>
  );
}
