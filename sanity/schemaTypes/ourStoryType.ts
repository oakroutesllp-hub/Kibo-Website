import { defineField, defineType } from "sanity";

// YouTube link validation for the three `*YoutubeUrl` fields below,
// 19 Dec 2026 (KIBO_Video_YouTube_Embed_Build_Brief.md). Accepts
// youtube.com / youtu.be links only, and checks a real 11-character
// video ID can be found — so a channel, playlist, or typo'd link is
// rejected right in Studio instead of silently producing a play button
// that opens nothing. Kept self-contained here (not imported from
// `src/lib/youtube.ts`) because Studio's own bundler doesn't resolve
// the app's `@/` path alias; the two copies must stay in sync.
const youtubeLinkRule = (value: string | undefined): true | string => {
  if (!value) return true; // optional field
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    return "That doesn't look like a link — paste the full address, starting with https://";
  }
  const host = url.hostname.replace(/^(www|m)\./, "");
  let id: string | null = null;
  if (host === "youtu.be") {
    id = url.pathname.split("/")[1] ?? null;
  } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (url.pathname === "/watch") id = url.searchParams.get("v");
    else if (url.pathname.startsWith("/embed/")) id = url.pathname.split("/")[2] ?? null;
  } else {
    return "Only YouTube links are accepted here (youtube.com or youtu.be).";
  }
  return id && /^[A-Za-z0-9_-]{11}$/.test(id)
    ? true
    : "Couldn't find a video in that link — paste the video's own link (the one from its Share button), not a channel or playlist link.";
};

const youtubeDescription =
  "Optional. Paste the normal YouTube link (the one from the video's Share button, or its address-bar URL). The video must be set to Unlisted or Public on YouTube — a Private video will not play. When this is filled in, a play button appears on the site and opens the video in a pop-up player; leave it empty and no play button shows.";

function youtubeField(name: string, title: string) {
  return defineField({
    name,
    title,
    type: "string",
    description: youtubeDescription,
    validation: (Rule) => Rule.custom(youtubeLinkRule),
  });
}

// Singleton document — one Our Story entry. Holds ONLY the
// image/video media slots for 3 of `/our-story`'s 4 sections (We
// Started by Listening, The Tiruppur Story, The Person Behind KIBO) —
// added 30 Aug 2026, owner: "make sure the image/video option is at
// hero, we are listening, where apparel runs deep, and the founder
// video — build functionality for both." Hero's own slot already
// existed on the `homepage` document (`heroMedia`/`heroVideo`); this
// mirrors that exact same pattern for the other three.
//
// Deliberately NOT a home for these sections' copy (headings,
// paragraphs, sub-block labels) — that stays fixed/code-level, same
// reasoning as every other locked section's data file on this site
// (see e.g. tiruppurSection.ts's own comment). Only the media toggle
// was asked to become owner-editable.
export const ourStoryType = defineType({
  name: "ourStory",
  title: "Our Story",
  type: "document",
  fields: [
    defineField({
      name: "listeningMedia",
      title: "We Started by Listening — image",
      type: "image",
      options: { hotspot: true },
      description:
        "Used if the video below is empty. Also used as the video's poster frame if both are set.",
    }),
    defineField({
      name: "listeningVideo",
      title: "We Started by Listening — video",
      type: "file",
      options: { accept: "video/*" },
      description: "Optional. Takes priority over the image and carousel above if any are set.",
    }),
    defineField({
      name: "listeningCarousel",
      title: "We Started by Listening — image carousel",
      type: "array",
      of: [{ type: "image", options: { hotspot: true } }],
      validation: (Rule) => Rule.max(6),
      description:
        "Optional — up to 6 images that scroll automatically. Used if the video above is empty; takes priority over the single image above if both are set.",
    }),
    defineField({
      // Added 10 Sep 2026, part of the site-wide alt-text pass. One
      // SHARED field per slot (image/video/carousel), same reasoning as
      // homepageType.ts's own `heroAltText` — covers whichever of the
      // three actually ends up showing.
      name: "listeningAltText",
      title: "We Started by Listening — alt text / description (optional)",
      description:
        'Describes this image, video, or carousel — whichever one is actually showing. Currently there\'s no automatic default at all (blank) if you leave this empty, so filling it in is the only way this slot gets a description. To deliberately confirm "no description, on purpose," type a single hyphen ( - ) instead of leaving it blank — same effect, but signals it was a choice, not an oversight.',
      type: "string",
    }),
    youtubeField("listeningYoutubeUrl", "We Started by Listening — YouTube link"),
    defineField({
      name: "tiruppurMedia",
      title: "Where Apparel Runs Deep — image",
      type: "image",
      options: { hotspot: true },
      description:
        "Used if the video below is empty. Also used as the video's poster frame if both are set.",
    }),
    defineField({
      name: "tiruppurVideo",
      title: "Where Apparel Runs Deep — video",
      type: "file",
      options: { accept: "video/*" },
      description: "Optional. Takes priority over the image and carousel above if any are set.",
    }),
    defineField({
      name: "tiruppurCarousel",
      title: "Where Apparel Runs Deep — image carousel",
      type: "array",
      of: [{ type: "image", options: { hotspot: true } }],
      validation: (Rule) => Rule.max(6),
      description:
        "Optional — up to 6 images that scroll automatically. Used if the video above is empty; takes priority over the single image above if both are set.",
    }),
    defineField({
      name: "tiruppurAltText",
      title: "Where Apparel Runs Deep — alt text / description (optional)",
      description:
        'Describes this image, video, or carousel — whichever one is actually showing. Currently there\'s no automatic default at all (blank) if you leave this empty, so filling it in is the only way this slot gets a description. To deliberately confirm "no description, on purpose," type a single hyphen ( - ) instead of leaving it blank — same effect, but signals it was a choice, not an oversight.',
      type: "string",
    }),
    youtubeField("tiruppurYoutubeUrl", "Where Apparel Runs Deep — YouTube link"),
    defineField({
      name: "founderMedia",
      title: "The Person Behind KIBO — image",
      type: "image",
      options: { hotspot: true },
      description:
        "Used if the video below is empty. Also used as the video's poster frame if both are set.",
    }),
    defineField({
      name: "founderVideo",
      title: "The Person Behind KIBO — video",
      type: "file",
      options: { accept: "video/*" },
      description: "Optional. Takes priority over the image and carousel above if any are set.",
    }),
    defineField({
      name: "founderCarousel",
      title: "The Person Behind KIBO — image carousel",
      type: "array",
      of: [{ type: "image", options: { hotspot: true } }],
      validation: (Rule) => Rule.max(6),
      description:
        "Optional — up to 6 images that scroll automatically. Used if the video above is empty; takes priority over the single image above if both are set.",
    }),
    defineField({
      name: "founderAltText",
      title: "The Person Behind KIBO — alt text / description (optional)",
      description:
        'Describes this image, video, or carousel — whichever one is actually showing. Currently there\'s no automatic default at all (blank) if you leave this empty, so filling it in is the only way this slot gets a description. To deliberately confirm "no description, on purpose," type a single hyphen ( - ) instead of leaving it blank — same effect, but signals it was a choice, not an oversight.',
      type: "string",
    }),
    youtubeField("founderYoutubeUrl", "The Person Behind KIBO — YouTube link"),
  ],
  preview: {
    prepare() {
      return { title: "Our Story" };
    },
  },
});
