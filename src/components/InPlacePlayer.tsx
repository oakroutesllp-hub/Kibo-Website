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
//  - "banner" (Tiruppur): the slot is a full-bleed banner of a different
//    shape from the video. It keeps its size while playing (23 Dec 2026,
//    owner: it shrank on phones, then grew back). On desktop the video sits
//    centred on black and the text panel fades out, driven by the
//    `data-playing` attribute set on the nearest `[data-banner]` ancestor.
//    Below `lg` the darkened picture shows above and below the video.
//
// Nothing loads from YouTube until play is pressed (same privacy/perf
// behaviour as the old modal). When the slot scrolls mostly out of view the
// video pauses and is hidden again (original picture + play button back);
// the iframe stays mounted, so pressing play resumes where it stopped.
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
  // `loaded`: the YouTube iframe has been created (after the first press of
  // play) and stays mounted so playback position is remembered.
  // `playing`: the video is currently shown in the slot. When the visitor
  // scrolls away it is paused and hidden, so the slot shows the original
  // picture + play button again; pressing play resumes where it stopped.
  const [loaded, setLoaded] = useState(false);
  const [playing, setPlaying] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const command = (func: "playVideo" | "pauseVideo") =>
    iframeRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: "command", func, args: [] }),
      "*",
    );

  // Tell the surrounding banner (if any) to grow / shrink.
  useEffect(() => {
    const banner = rootRef.current?.closest<HTMLElement>("[data-banner]");
    if (!banner) return;
    banner.dataset.playing = String(playing);
    return () => {
      delete banner.dataset.playing;
    };
  }, [playing]);

  // Keep captions on when the video is expanded (24 Dec 2026, owner: on a
  // phone, captions showed in place but disappeared in full screen). After
  // entering or leaving full screen, or rotating, tell the player to load its
  // caption module and select English again. These two player commands are
  // not in YouTube's published API, so they may be ignored; needs checking on
  // a real phone. It also turns captions back on if a viewer switched them
  // off before expanding.
  useEffect(() => {
    if (!playing) return;
    let timers: ReturnType<typeof setTimeout>[] = [];
    const post = (func: string, args: unknown[]) =>
      iframeRef.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args }), "*");
    const restore = () => {
      timers.forEach(clearTimeout);
      // Twice: the player is still re-laying itself out at the first attempt.
      timers = [400, 1500].map((delay) =>
        setTimeout(() => {
          post("loadModule", ["captions"]);
          post("setOption", ["captions", "track", { languageCode: "en" }]);
        }, delay),
      );
    };
    const events = ["fullscreenchange", "webkitfullscreenchange"] as const;
    events.forEach((name) => document.addEventListener(name, restore));
    window.addEventListener("orientationchange", restore);
    return () => {
      timers.forEach(clearTimeout);
      events.forEach((name) => document.removeEventListener(name, restore));
      window.removeEventListener("orientationchange", restore);
    };
  }, [playing]);

  // Turn full screen sideways on phones (24 Dec 2026, owner). Held upright,
  // full screen shows the video as a narrow strip with YouTube's captions far
  // below it at the bottom of the screen. While OUR player is the full-screen
  // element, ask the browser for landscape. The hold is only temporary: as soon
  // as the motion sensor shows the visitor has turned the phone sideways, it
  // is released so turning back upright works (owner: it "still stays
  // sideways"). It is also released on leaving full screen. Android Chrome
  // supports this; iPhone Safari does not and is left unchanged.
  // Desktop browsers reject the request, which is ignored.
  useEffect(() => {
    if (!playing) return;
    const doc = document as Document & { webkitFullscreenElement?: Element | null };
    const orientation = window.screen.orientation as ScreenOrientation & {
      lock?: (value: "landscape") => Promise<void>;
    };
    let locked = false;
    // Left/right tilt beyond 60 degrees means the phone is being held sideways.
    const onTilt = (e: DeviceOrientationEvent) => {
      if (Math.abs(e.gamma ?? 0) > 60) release();
    };
    const release = () => {
      window.removeEventListener("deviceorientation", onTilt);
      if (!locked) return;
      locked = false;
      orientation.unlock();
    };
    const apply = () => {
      const element = doc.fullscreenElement ?? doc.webkitFullscreenElement;
      if (element && element === iframeRef.current) {
        locked = true;
        orientation
          ?.lock?.("landscape")
          .then(() => window.addEventListener("deviceorientation", onTilt))
          .catch(() => {});
      } else {
        release();
      }
    };
    const events = ["fullscreenchange", "webkitfullscreenchange"] as const;
    events.forEach((name) => document.addEventListener(name, apply));
    return () => {
      events.forEach((name) => document.removeEventListener(name, apply));
      release();
    };
  }, [playing]);

  // Show the original picture again as soon as the video FINISHES, rather
  // than leaving its last frame in the slot (22 Dec 2026, owner). Pressing
  // play afterwards starts from the beginning. The YouTube player reports its
  // state by postMessage once it has been sent a "listening" handshake (see
  // the iframe's `onLoad`); state 0 means ended. If it ends while fullscreen,
  // wait for the visitor to leave fullscreen — hiding the iframe under them
  // would show a black screen.
  useEffect(() => {
    if (!playing) return;
    const doc = document as Document & { webkitFullscreenElement?: Element | null };
    const fullscreen = () => Boolean(doc.fullscreenElement ?? doc.webkitFullscreenElement);
    let ended = false;
    const finish = () => {
      if (ended && !fullscreen()) setPlaying(false);
    };
    const onMessage = (e: MessageEvent) => {
      if (e.source !== iframeRef.current?.contentWindow || typeof e.data !== "string") return;
      let data: { event?: string; info?: number | { playerState?: number } | null };
      try {
        data = JSON.parse(e.data);
      } catch {
        return;
      }
      const state =
        data.event === "onStateChange" ? data.info : typeof data.info === "object" ? data.info?.playerState : undefined;
      if (typeof state !== "number") return;
      ended = state === 0;
      finish();
    };
    window.addEventListener("message", onMessage);
    document.addEventListener("fullscreenchange", finish);
    document.addEventListener("webkitfullscreenchange", finish);
    return () => {
      window.removeEventListener("message", onMessage);
      document.removeEventListener("fullscreenchange", finish);
      document.removeEventListener("webkitfullscreenchange", finish);
    };
  }, [playing]);

  // Pause and hide when the VISITOR SCROLLS the slot mostly out of view.
  //
  // Driven by real scroll events only — not an IntersectionObserver — and
  // never while fullscreen or right after a resize/rotation. Reported
  // 21 Dec 2026: on a phone, rotating to landscape to fill the screen with
  // the video re-laid-out the page behind it, the slot briefly counted as
  // "out of view", the player was hidden and the visitor was left on a
  // black screen with no way back. Rotation and fullscreen are not scrolling.
  useEffect(() => {
    if (!playing) return;
    const el = rootRef.current;
    if (!el) return;
    let suppressUntil = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const doc = document as Document & { webkitFullscreenElement?: Element | null };
    const fullscreen = () => Boolean(doc.fullscreenElement ?? doc.webkitFullscreenElement);
    const quiet = () => {
      suppressUntil = Date.now() + 2000;
      clearTimeout(timer);
      timer = undefined;
    };
    // Phones fire `resize` while scrolling too (the address bar hides and
    // shows, changing height only), which suppressed every scroll and so the
    // video never paused (reported 22 Dec 2026). Only a WIDTH change means a
    // rotation or a real window resize.
    let width = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      quiet();
    };
    const check = () => {
      timer = undefined;
      if (fullscreen() || Date.now() < suppressUntil) return;
      const r = el.getBoundingClientRect();
      const shown = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
      if (r.height > 0 && shown / r.height < 0.2) {
        command("pauseVideo");
        setPlaying(false);
      }
    };
    const onScroll = () => {
      // Throttled, not debounced: a quick scroll away and straight back
      // never pauses long enough for a debounce to fire.
      if (Date.now() < suppressUntil || timer !== undefined) return;
      timer = setTimeout(check, 150);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", quiet);
    document.addEventListener("fullscreenchange", quiet);
    document.addEventListener("webkitfullscreenchange", quiet);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", quiet);
      document.removeEventListener("fullscreenchange", quiet);
      document.removeEventListener("webkitfullscreenchange", quiet);
    };
  }, [playing]);

  if (!youtubeId) return null;

  // `window` is only touched after a click, i.e. on the client.
  const src = loaded
    ? `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1&playsinline=1&cc_load_policy=1&cc_lang_pref=en&color=white&iv_load_policy=3&enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}`
    : "";

  function handlePlay() {
    if (loaded) {
      // Already created: just bring it back and resume from where it paused.
      setPlaying(true);
      command("playVideo");
    } else {
      setLoaded(true);
      setPlaying(true);
    }
  }

  return (
    <div
      ref={rootRef}
      className={playing ? "absolute inset-0 z-10 flex items-center justify-center bg-black max-lg:in-data-banner:bg-black/70" : "contents"}
    >
      {loaded && (
        <iframe
          ref={iframeRef}
          src={src}
          title={title}
          tabIndex={playing ? 0 : -1}
          aria-hidden={!playing}
          className={
            playing
              ? "aspect-video h-full max-w-full border-0 max-lg:in-data-banner:h-auto max-lg:in-data-banner:max-h-full max-lg:in-data-banner:w-full"
              : "pointer-events-none absolute left-0 top-0 h-px w-px border-0 opacity-0"
          }
          onLoad={() =>
            iframeRef.current?.contentWindow?.postMessage(
              JSON.stringify({ event: "listening", id: youtubeId, channel: "widget" }),
              "*",
            )
          }
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      )}
      {!playing && (
        <button
          type="button"
          onClick={handlePlay}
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
