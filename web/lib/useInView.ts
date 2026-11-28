"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * Whether an element is on screen — for the home page's live mocks, which run
 * only while somebody can see them (DESIGN §8.3). A board that keeps filling
 * itself three screens away is a timer burning a phone's battery for nobody.
 *
 * `once` latches the first sighting, for entrances; without it the value
 * follows the element in and out, for loops that should pause.
 */
export function useInView(
  ref: RefObject<Element | null>,
  { once = false, margin = "0px 0px -15% 0px" } = {},
): boolean {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) io.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { rootMargin: margin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, once, margin]);

  return inView;
}

/** The user's motion preference, read once on mount (false on the server). */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only read
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}
