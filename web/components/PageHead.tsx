import type { ReactNode } from "react";

/**
 * The top of every page but the home (DESIGN §7.21).
 *
 * It replaced the red mono eyebrow and left-aligned `h1` that opened each page
 * — the site's first direction, and the one the home page left behind in
 * November. A page now opens the way the home hero does:
 *
 * - **the caption** — a line off a timing screen: a red tick, the page's
 *   kicker in mono, an optional fact after a dot (`R22 · lights out …`), and
 *   hairlines that fade out on either side (centred) or run to the margin
 *   (start);
 * - **the title** in the display face, large;
 * - **a lede**, and optional actions.
 *
 * Over `.page-sky`, the hero's cool wash from above, full-bleed. Two
 * alignments: `center` for the pages that explain (the model, the rules,
 * contact, privacy, an invite), `start` for the pages you work in (the game,
 * the standings, a race, the F1 season) — a tool's title sits where the eye
 * starts reading the table under it.
 *
 * The head comes in with `.rise-in`, as the hero does. It is the one motion
 * on a working page: the content under it is there at once.
 */
export default function PageHead({
  kicker,
  meta,
  title,
  lede,
  children,
  align = "center",
  width = "64rem",
  contained = false,
  className = "",
}: {
  kicker: ReactNode;
  /** A fact after the kicker — a round, a count, a date. */
  meta?: ReactNode;
  title: ReactNode;
  lede?: ReactNode;
  /** Actions or controls under the lede. */
  children?: ReactNode;
  align?: "center" | "start";
  /** The container width, to line up with the body under it. */
  width?: string;
  /** Inside a layout that already holds the page to its width (the game):
   *  take the parent's width instead of insetting again. */
  contained?: boolean;
  className?: string;
}) {
  const center = align === "center";
  return (
    <header className={`relative pt-28 pb-12 sm:pt-32 sm:pb-14 ${className}`}>
      <div aria-hidden className="page-sky" />
      <div
        className={`relative mx-auto flex flex-col ${center ? "items-center text-center" : "items-start"}`}
        style={{ width: contained ? "100%" : `min(${width}, calc(100% - 2rem))` }}
      >
        <PageCaption kicker={kicker} meta={meta} align={align} className="rise-in" />
        <h1
          className={`display rise-in rise-in-2 font-extrabold tracking-tight ${
            center
              ? "mt-6 max-w-4xl text-[2.25rem] leading-[1.04] sm:text-6xl sm:leading-[1.02]"
              : "mt-5 max-w-3xl text-3xl leading-[1.05] sm:text-5xl"
          }`}
        >
          {title}
        </h1>
        {lede && (
          <p
            className={`rise-in rise-in-3 mt-5 max-w-2xl text-base leading-relaxed text-ink-dim sm:text-lg ${
              center ? "" : ""
            }`}
          >
            {lede}
          </p>
        )}
        {children && (
          <div
            className={`rise-in rise-in-4 mt-8 flex w-full flex-wrap items-center gap-3 ${
              center ? "justify-center" : ""
            }`}
          >
            {children}
          </div>
        )}
      </div>
    </header>
  );
}

/**
 * The timing-screen caption on its own — for a page head, and for the head of
 * a section inside a page when it needs one.
 */
export function PageCaption({
  kicker,
  meta,
  align = "center",
  className = "",
}: {
  kicker: ReactNode;
  meta?: ReactNode;
  align?: "center" | "start";
  className?: string;
}) {
  const center = align === "center";
  return (
    <p
      className={`flex w-full max-w-2xl items-center gap-3 font-mono text-[0.65rem] tracking-[0.2em] text-ink-mute uppercase sm:gap-4 sm:text-[0.68rem] ${
        center ? "justify-center" : ""
      } ${className}`}
    >
      {center && (
        <span aria-hidden className="h-px max-w-28 flex-1 bg-gradient-to-r from-transparent to-line-hi" />
      )}
      <span aria-hidden className="h-3 w-0.5 shrink-0 bg-race" />
      <span className="whitespace-nowrap text-ink-dim">{kicker}</span>
      {/* The fact after the kicker is a desktop luxury: on a phone the line
          has room for one thing, and the kicker is the thing. */}
      {meta && (
        <>
          <span aria-hidden className="hidden sm:inline">·</span>
          <span className="hidden truncate sm:inline">{meta}</span>
        </>
      )}
      <span
        aria-hidden
        className={`h-px flex-1 bg-gradient-to-l from-transparent to-line-hi ${center ? "max-w-28" : ""}`}
      />
    </p>
  );
}

/**
 * The head of a section inside a page: the caption, aligned to the start, over
 * a display `h2`. The red eyebrow and the ink-dim block label (§4.4) both give
 * way to it on the pages the new direction has reached.
 */
export function SectionHead({
  kicker,
  title,
  lede,
  id,
  className = "",
}: {
  kicker: ReactNode;
  title: ReactNode;
  lede?: ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <PageCaption kicker={kicker} align="start" />
      <h2 id={id} className="display mt-4 max-w-2xl scroll-mt-28 text-2xl leading-tight font-extrabold tracking-tight sm:text-3xl">
        {title}
      </h2>
      {lede && <p className="mt-3 max-w-2xl leading-relaxed text-ink-dim">{lede}</p>}
    </div>
  );
}
