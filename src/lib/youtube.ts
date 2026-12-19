// YouTube link → video ID, 19 Dec 2026 (KIBO_Video_YouTube_Embed_Build_
// Brief.md). The three /our-story videos (~2-2.5 min, with sound) are
// hosted on YouTube (Unlisted) and played in an embedded modal, not
// uploaded to Sanity. The owner pastes a normal YouTube link into
// Sanity; this pulls out just the 11-character video ID so the embed
// URL is always built by our own code from a validated ID, never from
// whatever text was pasted.
//
// Handles: youtube.com/watch?v=ID, youtu.be/ID, youtube.com/embed/ID
// (and the www./m./youtube-nocookie.com variants). Anything that
// doesn't parse to a well-formed ID returns null — callers treat null
// as "no video set" and hide the play button.
const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;

export function extractYouTubeId(input: string | null | undefined): string | null {
  if (!input) return null;

  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^(www|m)\./, "");
  let candidate: string | null = null;

  if (host === "youtu.be") {
    candidate = url.pathname.split("/")[1] ?? null;
  } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (url.pathname === "/watch") {
      candidate = url.searchParams.get("v");
    } else if (url.pathname.startsWith("/embed/")) {
      candidate = url.pathname.split("/")[2] ?? null;
    }
  }

  return candidate && YOUTUBE_ID.test(candidate) ? candidate : null;
}
