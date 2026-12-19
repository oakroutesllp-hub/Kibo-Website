"use client";

import { useCallback, useRef, useState } from "react";
import { YouTubeModal } from "@/components/YouTubeModal";

// The white round play button on the three /our-story media slots,
// 19 Dec 2026 (KIBO_Video_YouTube_Embed_Build_Brief.md) — until now a
// button that looked clickable and did nothing ("video coming soon").
// Now it opens that slot's YouTube video in YouTubeModal.
//
// A tiny client component on purpose: the three sections that use it
// are server components and stay that way; only this button (open/
// closed state, focus return) is client-side. Visual design is
// byte-for-byte what each section already had — same 40px circle,
// same 16px icon, same hover scale — see WeStartedByListeningSection.
// tsx's own comment on those sizes.
//
// Renders NOTHING when there's no YouTube ID: a play button that does
// nothing reads as a broken site (same reasoning that removed the
// WhatsApp button), so a slot with no link simply has no button.
export function YouTubePlayButton({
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
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    // Hand focus back to the button that opened the dialog.
    buttonRef.current?.focus();
  }, []);

  if (!youtubeId) return null;

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Play video — ${label}`}
        aria-haspopup="dialog"
        className="relative flex h-10 w-10 items-center justify-center rounded-full bg-background shadow-md transition-transform hover:scale-105"
      >
        <svg viewBox="0 0 24 24" className="ml-1 h-4 w-4 fill-charcoal" aria-hidden="true">
          <path d="M8 5v14l11-7z" />
        </svg>
      </button>
      {open && <YouTubeModal videoId={youtubeId} title={title} onClose={close} />}
    </>
  );
}
