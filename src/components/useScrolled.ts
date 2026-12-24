"use client";

import { useSyncExternalStore } from "react";

// True once the page has moved off the very top. The fixed bars use it to show
// their thin divider line only when content is sliding under them
// (24 Dec 2026, owner: "hide both lines at the top and show them on scroll").
function subscribe(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

export function useScrolled() {
  return useSyncExternalStore(
    subscribe,
    () => window.scrollY > 4,
    () => false,
  );
}
