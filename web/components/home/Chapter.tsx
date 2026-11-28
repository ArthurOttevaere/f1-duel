import type { ReactNode } from "react";
import Reveal from "@/components/home/Reveal";

/**
 * The parts every chapter of the home page is built from (DESIGN §7.20).
 *
 * The page used to be three sections in one hand — red eyebrow, left-aligned
 * h2, a column of text, a product shot beside it — so it read as one long
 * section. A chapter is a different rhythm: a **tag** and a **centred
 * headline** that own the full width, then one or more **feature rows** that
 * alternate sides, each a short column of text against a **stage** where
 * something real is being played.
 */

/** The small capsule over a chapter's headline. A badge, so a capsule (§5.4). */
export function ChapterTag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-line bg-glass px-3 py-1 font-mono text-[0.65rem] tracking-[0.18em] text-ink-dim uppercase">
      {children}
    </span>
  );
}

export function ChapterHead({
  tag,
  title,
  lede,
}: {
  tag: ReactNode;
  title: ReactNode;
  lede?: ReactNode;
}) {
  return (
    <Reveal className="mx-auto flex max-w-3xl flex-col items-center text-center">
      <ChapterTag>{tag}</ChapterTag>
      <h2 className="display mt-5 text-[2rem] leading-[1.05] font-extrabold tracking-tight sm:text-5xl sm:leading-[1.02]">
        {title}
      </h2>
      {lede && (
        <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-dim sm:text-lg">
          {lede}
        </p>
      )}
    </Reveal>
  );
}

/** The red tick of a feature row's list — drawn, not a glyph (§9). */
function Tick() {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className="mt-[0.2rem] size-4 shrink-0 text-race">
      <path
        d="m3.5 8.5 3 3 6-7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Text against a stage. `flip` puts the stage on the left from `lg` up; below
 * it the text always comes first, because on a phone the stage is the picture
 * of what the words just said.
 */
export function FeatureRow({
  label,
  title,
  body,
  points,
  action,
  stage,
  flip = false,
}: {
  label: ReactNode;
  title: ReactNode;
  body?: ReactNode;
  points?: ReactNode[];
  action?: ReactNode;
  stage: ReactNode;
  flip?: boolean;
}) {
  return (
    <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
      <Reveal
        className={`lg:col-span-5 ${flip ? "lg:order-2 lg:col-start-8" : ""}`}
      >
        <p className="flex items-center gap-2 font-mono text-xs tracking-[0.18em] text-race uppercase">
          <span aria-hidden className="size-1.5 rounded-full bg-race" />
          {label}
        </p>
        <h3 className="display mt-4 text-2xl leading-tight font-extrabold tracking-tight sm:text-3xl">
          {title}
        </h3>
        {body && (
          <p className="mt-4 leading-relaxed text-ink-dim">{body}</p>
        )}
        {points && points.length > 0 && (
          <ul className="mt-6 flex flex-col gap-3 border-t border-line pt-6 text-sm leading-relaxed text-ink-dim">
            {points.map((p, i) => (
              <li key={i} className="flex gap-3">
                <Tick />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        )}
        {action && <div className="mt-8">{action}</div>}
      </Reveal>
      <Reveal
        delay={120}
        className={`lg:col-span-7 ${flip ? "lg:order-1 lg:col-start-1 lg:row-start-1" : ""}`}
      >
        {stage}
      </Reveal>
    </div>
  );
}

/**
 * Where a mock is played. A panel lit from one corner in the race red, with
 * whatever runs inside it cropped by its edge — a window onto the product,
 * not a framed screenshot of it.
 */
export function Stage({
  children,
  glow = "top-left",
  className = "",
}: {
  children: ReactNode;
  glow?: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  className?: string;
}) {
  return (
    <div className={`stage stage--${glow} ${className}`}>
      <div className="relative">{children}</div>
    </div>
  );
}
