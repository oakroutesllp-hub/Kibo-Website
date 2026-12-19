"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

// Wide, dark-backdrop video modal, 19 Dec 2026 (KIBO_Video_YouTube_Embed_
// Build_Brief.md). A sibling of Modal.tsx rather than a `size` prop on
// it: that one is a form dialog (`max-w-md`, `p-6`, light card), the
// opposite of what a video needs, and nothing about it should change
// for the forms that already use it.
//
// - The iframe only exists while this component is mounted, and the
//   parent mounts it only when open — so nothing loads from YouTube
//   until a visitor actually clicks play, and closing unmounts the
//   iframe, which is what stops the audio.
// - `youtube-nocookie.com` (YouTube's privacy-enhanced domain): sets no
//   tracking cookies until the visitor actually presses play, which
//   keeps this consistent with the cookieless stance the Privacy
//   Policy states for the site itself.
// - Closes on Escape, backdrop click, or the ✕ button. Body scroll is
//   locked while open, same as Modal.tsx. Focus moves into the dialog
//   on open; the parent returns it to the play button on close.
// - Size: near-full-width on phones, capped at 64rem on desktop, AND
//   capped by viewport height (so a landscape phone — wide but short —
//   still fits the whole 16:9 frame instead of cropping it). The `7rem`
//   reserve is deliberate: the ✕ button sits 48px ABOVE the frame, so
//   the frame has to leave ≥56px at the top. First version reserved
//   5rem and the ✕ landed 8px off-screen on a 812×375 landscape phone —
//   caught in testing, not by inspection.
export function YouTubeModal({
  videoId,
  title,
  onClose,
}: {
  videoId: string;
  title: string;
  onClose: () => void;
}) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  // Held in a ref so the effect below runs once per open, even if the
  // parent hands in a fresh `onClose` function on every render.
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    document.addEventListener("keydown", onKeyDown);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    closeButtonRef.current?.focus();

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const src =
    `https://www.youtube-nocookie.com/embed/${videoId}` +
    "?autoplay=1&rel=0&modestbranding=1&playsinline=1&cc_load_policy=1";

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-2 sm:p-6"
      onClick={() => onCloseRef.current()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="relative"
        style={{ width: "min(100%, 64rem, calc((100dvh - 7rem) * 16 / 9))" }}
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={() => onCloseRef.current()}
          aria-label="Close video"
          className="absolute -top-12 right-0 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/30 active:bg-white/30"
        >
          <span aria-hidden="true" className="text-h4 leading-none">
            ✕
          </span>
        </button>
        <div className="aspect-video w-full overflow-hidden rounded-lg bg-black shadow-xl">
          <iframe
            src={src}
            title={title}
            className="h-full w-full"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
      </div>
    </div>,
    document.body,
  );
}
