"use client";

import { useEffect } from "react";

/**
 * Adds `lp-reveal` elements to the DOM a `lp-in` class as they scroll
 * into view. Progressive enhancement: content is always present; this
 * only controls the fade/slide-in. No-op when reduced motion is set.
 */
export function useReveal(root?: HTMLElement | null) {
  useEffect(() => {
    const target = root ?? document;
    const items = Array.from(target.querySelectorAll<HTMLElement>(".lp-reveal"));

    if (items.length === 0) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      items.forEach((el) => el.classList.add("lp-in"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("lp-in");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12 }
    );

    items.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [root]);
}