"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/**
 * The home hero's picture from `lg` up: a Formula 1 car under the lights, the
 * way a team teases a car before its launch (DESIGN §6.3).
 *
 * The car is a still rendered from a real 3D model — "2027 Formula 1 Car" by
 * Abu Saif, CC BY 4.0, credited on /contact — with every material blacked out
 * and only red light on it: a red wall behind, a soft light above, the tyres
 * matte. The model carries no texture, so there is no livery and no mark to
 * hide; the teaser look is a choice of light, not a blur over a logo. The
 * render is reproducible: `brand/car-teaser/` holds the rig.
 *
 * It replaced `HeroStage` (the circuit with four cards in orbit), which the
 * user did not want: "le circuit en 2D posé avec des trucs autour".
 *
 * **The site's black is the floor.** No wall, no turntable, no halo behind
 * it (all tried, all refused: "un rond noir qui flotte"). The render carries
 * its own soft shadow and a faint reflection of the car's red edges, baked
 * in by `brand/car-teaser/crop.cjs`, fading out a few centimetres below the
 * tyres — so the page itself reads as a glossy floor.
 *
 * What moves, and what each motion means:
 * - **the lights come up** once — the car arrives dark and is lit, the
 *   reveal itself;
 * - **a band of light sweeps the bodywork** every eight seconds, masked to
 *   the car's own alpha, so it can only ever cross the car;
 * - **the car leans** a few pixels with the pointer;
 * - **the callouts** — the opponent's numbers, pinned to the car like an
 *   engineering reveal — draw themselves in after the lights.
 *
 * The image is a picture of the opponent and is labelled as one; the callouts
 * are words a screen reader reads in order.
 */

export type Callout = {
  /** Anchor on the car, in % of the image box. */
  x: number;
  y: number;
  /** The leader runs up from the anchor, or down. */
  dir: "up" | "down";
  /** Text block on the left or right of the leader. */
  side: "left" | "right";
  value: ReactNode;
  label: ReactNode;
};

const SRC = "/home/car-teaser.webp";
const SRC_SM = "/home/car-teaser-1200.webp";
/** The render's aspect ratio, so the box exists before the image arrives. */
const RATIO = "2750 / 932";

export default function HeroReveal({
  callouts,
  caption,
}: {
  callouts: Callout[];
  caption: ReactNode;
}) {
  const stage = useRef<HTMLDivElement>(null);

  // Lean towards the pointer — mouse only, and only when motion is welcome.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty("--mx", (e.clientX / window.innerWidth - 0.5).toFixed(3));
        el.style.setProperty("--my", (e.clientY / window.innerHeight - 0.5).toFixed(3));
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={stage} className="car-stage relative mx-auto w-[min(80rem,100%)] pt-36 pb-16">

      <figure className="car-lean relative mx-auto w-[min(68rem,92%)]">
        <div className="car-box relative" style={{ aspectRatio: RATIO }}>
          {/* A <picture> so the image is only fetched where it is drawn:
              below `lg` the stage is `display: none`, and a hidden <img> is
              still downloaded. Under `lg` the fallback is an empty pixel. */}
          <picture>
            <source
              media="(min-width: 1024px)"
              srcSet={`${SRC_SM} 1200w, ${SRC} 2400w`}
              sizes="(min-width: 1280px) 68rem, 92vw"
            />
            <img
              src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="
              alt="A Formula 1 car in profile, blacked out and lit in red, before its reveal"
              width={2400}
              height={813}
              fetchPriority="high"
              decoding="async"
              className="car-img absolute inset-0 h-full w-full"
            />
          </picture>
          {/* The sweep: a band of light, masked to the car's own alpha. */}
          <div aria-hidden className="car-sweep" style={{ "--car": `url(${SRC_SM})` } as CSSProperties} />

          {callouts.map((c, i) => (
            <Pin key={i} c={c} i={i} />
          ))}
        </div>
        <figcaption className="car-caption mt-6 text-center font-mono text-[0.65rem] tracking-[0.22em] text-ink-mute uppercase">
          {caption}
        </figcaption>
      </figure>
    </div>
  );
}

function Pin({ c, i }: { c: Callout; i: number }) {
  return (
    <div
      className={`car-pin car-pin--${c.dir} car-pin--${c.side}`}
      style={{ left: `${c.x}%`, top: `${c.y}%`, "--pi": i } as CSSProperties}
    >
      <span aria-hidden className="car-pin-dot" />
      <span aria-hidden className="car-pin-line" />
      <span className="car-pin-text">
        <span className="display block text-xl leading-none font-extrabold tracking-tight text-ink">
          {c.value}
        </span>
        <span className="mt-1.5 block font-mono text-[0.6rem] leading-snug tracking-[0.14em] whitespace-nowrap text-ink-mute uppercase">
          {c.label}
        </span>
      </span>
    </div>
  );
}
