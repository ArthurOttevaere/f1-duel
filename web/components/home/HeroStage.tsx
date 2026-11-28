"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import CircuitTrace from "@/components/CircuitTrace";
import { DriverAvatar } from "@/components/DriverChip";
import { bandFor } from "@/lib/bands";
import { formatPoints, shortName } from "@/lib/format";
import { driverColor } from "@/lib/teams";
import type { CircuitTrace as Trace } from "@/lib/circuits";
import type { ModelForm } from "@/lib/duels";
import type { RecentRace, RowDriver } from "@/lib/lastRace";
import type { Driver } from "@/lib/types";

export type HeroBold = {
  driver: RowDriver;
  position: number;
  probability: number;
  points: number;
  raceName: string;
};

/**
 * The home hero's picture, from `lg` up (DESIGN §6.3).
 *
 * The circuit in the middle with a car lapping it, and four cards in orbit
 * round it — each one a different reason to play, each read off real rows:
 *
 * - **Your top 10** — the board, three slots filled, the fourth open.
 * - **The bold call** — last Sunday's long shot and what it paid.
 * - **The model, lately** — its last scores as bars, its average and best.
 *   This used to be a card laid *on* the circuit card; the user did not want
 *   one card over another, so it is a card of its own in the orbit.
 * - **The field** — how many players beat it last time.
 *
 * It replaced `HeroFloat` (one glass card beside the headline), which the
 * user found too static. The motion is layered so that nothing ever stops
 * and nothing ever shouts: the car laps every nine seconds, each card drifts
 * on its own slow period, and the whole orbit leans a few pixels towards the
 * pointer — nearer cards further, the circuit least (written to CSS custom
 * properties on the stage, so React never re-renders for it).
 *
 * Every card is a picture of something, `aria-hidden`; the sentence under the
 * headline and the chapters below carry the same facts in words.
 */
export default function HeroStage({
  trace,
  board,
  bold,
  recent,
  form,
  field,
}: {
  trace: Trace;
  board: Driver[];
  bold: HeroBold | null;
  recent: RecentRace[];
  form: ModelForm | null;
  field: { raceName: string; beat: number; players: number } | null;
}) {
  const stage = useRef<HTMLDivElement>(null);

  // Lean towards the pointer. Mouse only, and only when motion is welcome.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const x = e.clientX / window.innerWidth - 0.5;
        const y = e.clientY / window.innerHeight - 0.5;
        el.style.setProperty("--mx", x.toFixed(3));
        el.style.setProperty("--my", y.toFixed(3));
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  const bars = [...recent].reverse(); // oldest → newest, left to right
  const top = Math.max(1, ...bars.map((r) => r.total));

  return (
    <div ref={stage} aria-hidden className="hero-stage relative mx-auto h-[36rem] w-[min(76rem,100%)]">
      {/* The orbit the cards ride on — two hairline ellipses, the outer one
          dashed, tilted like a banked track seen from the grandstand. */}
      <svg
        viewBox="0 0 1200 520"
        className="orbit absolute inset-0 h-full w-full"
        preserveAspectRatio="none"
      >
        <ellipse cx="600" cy="270" rx="560" ry="200" fill="none" stroke="rgb(255 255 255 / 0.07)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        <ellipse cx="600" cy="270" rx="430" ry="150" fill="none" stroke="rgb(255 255 255 / 0.05)" strokeWidth="1" strokeDasharray="3 7" vectorEffect="non-scaling-stroke" />
      </svg>

      {/* The circuit */}
      <div className="layer absolute top-1/2 left-1/2 w-[30rem] -translate-x-1/2 -translate-y-1/2" style={{ "--depth": 6 } as CSSProperties}>
        <div className="stage-in" style={{ "--in": "120ms" } as CSSProperties}>
          <CircuitTrace trace={trace} lap />
        </div>
      </div>

      {/* ── Your top 10 ── */}
      {board.length >= 3 && (
        <Orbit className="top-[4%] left-[1%]" depth={22} tilt={-5} period="7.5s" delay="260ms">
          <Card className="w-60">
            <Head>Your top 10</Head>
            <ol className="mt-3 flex flex-col gap-1.5">
              {board.slice(0, 3).map((d, i) => (
                <li key={d.driver_id} className="flex items-center gap-2.5 rounded-control border border-line bg-glass px-2 py-1.5">
                  <span className="w-5 font-mono text-[0.7rem] text-ink-mute">P{i + 1}</span>
                  <span className="h-4 w-0.5" style={{ background: driverColor(d) }} />
                  <DriverAvatar driver={d} size={20} />
                  <span className="truncate text-xs font-medium">{shortName(d.driver_id)}</span>
                </li>
              ))}
              <li className="flex items-center gap-2.5 rounded-control border border-dashed border-race/70 bg-race/5 px-2 py-1.5">
                <span className="w-5 font-mono text-[0.7rem] text-race">P4</span>
                <span className="text-xs text-ink-mute">Choose a driver…</span>
              </li>
            </ol>
          </Card>
        </Orbit>
      )}

      {/* ── The bold call ── */}
      {bold && (
        <Orbit className="top-[2%] right-[2%]" depth={18} tilt={5} period="8.5s" delay="380ms">
          <Card className="w-64">
            <div className="flex items-start justify-between gap-3">
              <Head>The call it didn&apos;t make</Head>
              <span className="display -mt-1 rotate-[-4deg] rounded-control border-2 border-race px-1.5 py-0.5 text-sm leading-none font-extrabold text-race">
                {bandFor(bold.probability).mult}
              </span>
            </div>
            <div className="mt-3 flex items-center gap-3">
              <DriverAvatar
                driver={{ driver_id: bold.driver.id, code: bold.driver.name.slice(0, 3).toUpperCase(), team_color: bold.driver.color }}
                size={36}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">
                  {bold.driver.name}, P{bold.position}
                </p>
                <p className="font-mono text-[0.65rem] text-ink-mute">
                  model gave it {bold.probability < 0.01 ? "<1" : Math.round(bold.probability * 100)}%
                </p>
              </div>
              <p className="font-mono text-2xl font-semibold">+{bold.points}</p>
            </div>
          </Card>
        </Orbit>
      )}

      {/* ── The model, lately ── */}
      {bars.length > 0 && (
        <Orbit className="bottom-[15%] left-[7%]" depth={14} tilt={3} period="9s" delay="500ms">
          <Card className="w-56">
            <Head>The model, lately</Head>
            <div className="mt-3 flex h-14 items-end gap-1.5">
              {bars.map((r, i) => (
                <span key={r.round} className="flex h-full flex-1 flex-col justify-end">
                  <span
                    className={`bar-grow w-full rounded-[2px] ${i === bars.length - 1 ? "bg-race" : "bg-ink/25"}`}
                    style={{ height: `${Math.max(8, (r.total / top) * 100)}%`, "--bi": i } as CSSProperties}
                  />
                </span>
              ))}
            </div>
            <div className="mt-1.5 flex gap-1.5">
              {bars.map((r) => (
                <span key={r.round} className="flex-1 text-center font-mono text-[0.55rem] text-ink-mute">
                  {formatPoints(r.total)}
                </span>
              ))}
            </div>
            {form && (
              <p className="mt-3 border-t border-line pt-2.5 font-mono text-[0.6rem] tracking-[0.12em] text-ink-mute uppercase">
                Avg <span className="text-ink">{formatPoints(Number(form.average.toFixed(1)))}</span>
                {form.best && (
                  <>
                    {" "}· best <span className="text-ink">{formatPoints(form.best.points)}</span>
                  </>
                )}
              </p>
            )}
          </Card>
        </Orbit>
      )}

      {/* ── The field ── */}
      {field && field.players > 0 && (
        <Orbit className="right-[8%] bottom-[18%]" depth={26} tilt={-3} period="8s" delay="620ms">
          <Card className="w-56">
            <Head>{field.raceName.replace(" Grand Prix", " GP")}</Head>
            <p className="mt-2 text-sm leading-snug">
              <span className="display text-2xl font-extrabold">{field.beat}</span>
              <span className="text-ink-mute"> of {field.players}</span> players
              <br />
              beat the model
            </p>
            <div className="mt-3 flex h-1.5 gap-0.5">
              {Array.from({ length: field.players }, (_, i) => (
                <span key={i} className={`flex-1 ${i < field.beat ? "bg-race" : "bg-line"}`} />
              ))}
            </div>
          </Card>
        </Orbit>
      )}
    </div>
  );
}

/** A card's position in the orbit: depth for the parallax, its own tilt and
 *  drift period, and its entrance delay. */
function Orbit({
  children,
  className,
  depth,
  tilt,
  period,
  delay,
}: {
  children: ReactNode;
  className: string;
  depth: number;
  tilt: number;
  period: string;
  delay: string;
}) {
  return (
    <div className={`layer absolute ${className}`} style={{ "--depth": depth } as CSSProperties}>
      <div className="stage-in" style={{ "--in": delay } as CSSProperties}>
        <div className="drift" style={{ "--period": period } as CSSProperties}>
          <div style={{ transform: `rotate(${tilt}deg)` }}>{children}</div>
        </div>
      </div>
    </div>
  );
}

function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`float-card p-4 ${className}`}>{children}</div>;
}

function Head({ children }: { children: ReactNode }) {
  return (
    <p className="font-mono text-[0.58rem] tracking-[0.18em] text-ink-mute uppercase">
      {children}
    </p>
  );
}
