"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/**
 * The home page's one entrance: a block comes into focus as it reaches the
 * reader — out of a blur, up a few pixels, in 700ms. DESIGN §8.3.
 *
 * It writes `data-in` on its own element instead of holding state, so the
 * children never re-render for it, and the live mocks inside can key their
 * own CSS off `[data-in]` (the matrix fills, the ticket stamps).
 *
 * Content is never hidden from somebody who cannot run this: the hidden
 * pre-state lives under `@media (scripting: enabled)` in globals.css, so with
 * scripting off — or a browser too old to know the query — the page is simply
 * there.
 */
export default function Reveal({
  children,
  className = "",
  delay = 0,
  as: Tag = "div",
  id,
}: {
  children: ReactNode;
  className?: string;
  /** Milliseconds, for a sibling that should land a beat after another. */
  delay?: number;
  as?: "div" | "section" | "li";
  id?: string;
}) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.setAttribute("data-in", "");
          io.disconnect();
        }
      },
      // A little before the bottom edge, so the block has finished arriving
      // by the time the eye gets to it rather than starting as it does.
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      // The union of three intrinsic elements is not one ref type to TS.
      ref={ref as never}
      id={id}
      className={`reveal ${className}`}
      style={delay ? ({ "--reveal-delay": `${delay}ms` } as CSSProperties) : undefined}
    >
      {children}
    </Tag>
  );
}
