"use client";

import { useEffect, useRef, useState } from "react";
import { formatPoints } from "@/lib/format";
import { useInView, usePrefersReducedMotion } from "@/lib/useInView";

/** Named rather than passed: a server page cannot hand a function to a client component. */
const FORMATS = {
  // Grouped by hand, not `toLocaleString`: the server and Safari must print
  // the same characters while this hydrates (lib/dates.ts says why).
  int: (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ","),
  // Halves survive: a total can land on .5, and the last frame is exact.
  points: (n: number) => formatPoints(Math.round(n * 2) / 2),
};

/**
 * A number that runs up to its value the first time it is seen — the way a
 * timing screen settles on a lap time. Server-renders the final value, so the
 * number is right without JavaScript and for a screen reader at any moment;
 * only the visible digits run.
 */
export default function CountUp({
  to,
  duration = 1200,
  delay = 0,
  format: formatName = "int",
  className = "",
}: {
  to: number;
  duration?: number;
  delay?: number;
  format?: keyof typeof FORMATS;
  className?: string;
}) {
  const format = FORMATS[formatName];
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true });
  const reduced = usePrefersReducedMotion();
  const [value, setValue] = useState<number | null>(null);

  // Below the fold on load, so the zero it waits at is never the first thing
  // anybody reads; above it, `seen` arrives on the same frame.
  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only
      setValue((v) => v ?? 0);
    }
  }, []);

  useEffect(() => {
    if (!seen || reduced) return;
    let raf = 0;
    const start = performance.now() + delay;
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      // The house ease-out, as a curve: fast off the line, long settle.
      const eased = 1 - Math.pow(1 - t, 4);
      setValue(to * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seen, reduced, to, duration, delay]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      <span aria-hidden>{format(value ?? to)}</span>
      <span className="sr-only">{format(to)}</span>
    </span>
  );
}
