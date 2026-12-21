"use client";

import { useEffect, useRef, useState } from "react";

// In-place YouTube playback for the three /our-story media slots,
// 21 Dec 2026 (owner: the pop-up "looks tacky" — dark overlay, YouTube's
// own chrome in a black box, abrupt size jump). Replaced the old YouTubePlayButton
// + YouTubeModal in those three sections: pressing play swaps the slot's
// picture for the video, in the same place, with no overlay.
//
// Two shapes, one component:
//  - "card" (Founder, Listening): the slot is already a 16:9 frame, so the
//    video simply fills it.
//  - "banner" (Tiruppur): the slot is a wide full-bleed banner, wider than
//    a video. While playing, the banner grows to a 16:9 height, its text
//    panel fades out, and the video sits centred on black. That resize is
//    driven by a `data-playing` attribute this component sets on its
//    nearest `[data-banner]` ancestor (the banner itself is a server
//    component, so it cannot hold this state) — see TiruppurStorySection.
//
// Nothing loads from YouTube until play is pressed (same privacy/perf
// behaviour as the old modal). The video pauses whenever the slot scrolls
// mostly out of view, so sound never plays unseen.
//
// Renders NOTHING when there's no YouTube ID (a play button that does
// nothing reads as a broken site).
export function InPlacePlayer({
  youtubeId,
  label,
  title,
}: {
  youtubeId: string | null;
  /** Section name, used in the button's aria-label ("Play video — {label}"). */
  label: string;
  /** Accessible title for the embedded player (iframe `title`). */
  title: string;
}) {
  const [playing, setPlaying] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Tell the surrounding banner (if any) to grow / shrink.
  useEffect(() => {
    const banner = rootRef.current?.closest<HTMLElement>("[data-banner]");
    if (!banner) return;
    banner.dataset.playing = String(playing);
    return () => {
      delete banner.dataset.playing;
    };
  }, [playing]);

  // Pause when the slot is scrolled mostly out of view.
  useEffect(() => {
    if (!playing) return;
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          iframeRef.current?.contentWindow?.postMessage(
            JSON.stringify({ event: "command", func: "pauseVideo", args: [] }),
            "*",
          );
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [playing]);

  if (!youtubeId) return null;

  // `window` is only touched after a click, i.e. on the client.
  const src = playing
    ? `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1&playsinline=1&cc_load_policy=1&color=white&iv_load_policy=3&enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}`
    : "";

  return (
    <div
      ref={rootRef}
      className={playing ? "absolute inset-0 z-10 flex items-center justify-center bg-black" : "contents"}
    >
      {playing ? (
        <iframe
          ref={iframeRef}
          src={src}
          title={title}
          className="aspect-video h-full max-w-full border-0"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`Play video — ${label}`}
          className="relative flex h-12 w-12 items-center justify-center rounded-full bg-background shadow-md transition-transform hover:scale-105"
        >
          <svg viewBox="0 0 24 24" className="ml-1 h-5 w-5 fill-charcoal" aria-hidden="true">
            <path d="M8 5v14l11-7z" />
          </svg>
        </button>
      )}
    </div>
  );
}
