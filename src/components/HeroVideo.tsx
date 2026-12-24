"use client";

import { useEffect, useRef, useState, type VideoHTMLAttributes } from "react";

// The home cover video (24 Dec 2026, owner: on an iPhone it showed a play
// button that did nothing). iPhones refuse to autoplay in some situations,
// such as Low Power Mode. The hero's text and fade sit on top of the video,
// so Safari's own play button could not be tapped. That button is hidden in
// globals.css (.hero-video), leaving the still picture, and playback is
// started on the visitor's first tap anywhere on the page.
export function HeroVideo({
  phoneAnimation,
  ...props
}: VideoHTMLAttributes<HTMLVideoElement> & { phoneAnimation?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  // Low Power Mode blocks all video autoplay, but an animated picture still
  // moves, so phones get one when (and only when) the video is refused. The
  // owner manages it in Sanity (Homepage, "iPhone backup"); with none set,
  // the video's own still picture stays.
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    // React sets `muted` late; iPhones only allow autoplay for muted video.
    video.muted = true;
    const start = () => {
      if (!video.paused) return;
      video
        .play()
        .then(() => setBlocked(false))
        .catch((error: Error) => {
          if (error.name === "NotAllowedError" && window.matchMedia("(max-width: 639px)").matches) setBlocked(true);
        });
    };
    start();
    const events = ["touchend", "click", "visibilitychange"] as const;
    events.forEach((name) => document.addEventListener(name, start));
    return () => events.forEach((name) => document.removeEventListener(name, start));
  }, []);

  return (
    <>
      <video ref={ref} {...props} autoPlay muted loop playsInline />
      {blocked && phoneAnimation && (
        // A plain <img>: the image optimiser would flatten the animation.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={phoneAnimation} alt="" className="absolute inset-0 h-full w-full object-cover object-top" />
      )}
    </>
  );
}
