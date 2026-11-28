"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DriverAvatar } from "@/components/DriverChip";
import { formatPoints } from "@/lib/format";
import { useInView, usePrefersReducedMotion } from "@/lib/useInView";
import type { LastRaceRow, RowDriver } from "@/lib/lastRace";

/**
 * How a call turned out, in one glyph. The column is the whole argument of
 * this section — the model is good, and it is not perfect — so the outcomes
 * have to be told apart at a glance rather than read.
 */
const MARKS = {
  exact: { glyph: "✓", label: "exact position", tone: "text-emerald-400" },
  near: { glyph: "~", label: "one off", tone: "text-amber-300" },
  in_top10: { glyph: "•", label: "in the top 10", tone: "text-ink-dim" },
  miss: { glyph: "·", label: "outside the top 10", tone: "text-ink-mute" },
} as const;

/**
 * The last race as a before-and-after (DESIGN §7.20).
 *
 * Left of the line, the ten the model filed before the race; right of it, the
 * ten who actually finished. Its list is set from the left edge and the
 * result from the right, so at rest the two sit side by side and a row reads
 * "its call | what happened"; drag the line and one list takes the whole
 * width. A row where both halves carry the same driver is a call it got
 * exactly — and it is washed green on both sides, so the hits survive any
 * position of the handle.
 *
 * On arrival the handle sweeps once across, so nobody has to guess that it
 * moves. It stops for good the moment somebody touches it, and never runs
 * under reduced motion.
 *
 * The layers are pictures of a table, so they are hidden from assistive tech
 * and the real table is rendered beside them, visually hidden.
 */
export default function DuelSlider({
  rows,
  raceName,
}: {
  rows: LastRaceRow[];
  raceName: string;
}) {
  const [split, setSplit] = useState(50);
  const zone = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const seen = useInView(zone, { once: true });
  const reduced = usePrefersReducedMotion();

  // The one sweep: 50 → 74 → 26 → 50, eased, 2.4s.
  useEffect(() => {
    if (!seen || reduced || touched.current) return;
    const keys = [50, 74, 26, 50];
    const D = 2400;
    let raf = 0;
    const start = performance.now() + 350;
    const tick = (now: number) => {
      if (touched.current) return;
      const t = Math.min(1, Math.max(0, (now - start) / D));
      const seg = Math.min(keys.length - 2, Math.floor(t * (keys.length - 1)));
      const local = t * (keys.length - 1) - seg;
      const e = local < 0.5 ? 4 * local ** 3 : 1 - (-2 * local + 2) ** 3 / 2;
      setSplit(keys[seg] + (keys[seg + 1] - keys[seg]) * e);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seen, reduced]);

  const fromPointer = useCallback((clientX: number) => {
    const box = zone.current?.getBoundingClientRect();
    if (!box) return;
    const pct = ((clientX - box.left) / box.width) * 100;
    setSplit(Math.min(100, Math.max(0, pct)));
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    touched.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    fromPointer(e.clientX);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) fromPointer(e.clientX);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 20 : 5;
    const next =
      e.key === "ArrowLeft" || e.key === "ArrowDown"
        ? split - step
        : e.key === "ArrowRight" || e.key === "ArrowUp"
          ? split + step
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? 100
              : null;
    if (next === null) return;
    e.preventDefault();
    touched.current = true;
    setSplit(Math.min(100, Math.max(0, next)));
  };

  return (
    <div className="stage stage--flush stage--top-right">
      {/* H-6's flag survives the rebuild: the end of a race, cut into the
          top edge of the stage rather than banding the section (§6.4). */}
      <div aria-hidden className="checker-rule absolute inset-x-0 top-0" />
      <AccessibleTable rows={rows} raceName={raceName} />

      <div className="relative">
        <div aria-hidden className="grid grid-cols-[2rem_minmax(0,1fr)_3.75rem] items-end gap-x-3 px-3 pb-3 font-mono text-[0.6rem] tracking-[0.16em] text-ink-mute uppercase sm:grid-cols-[2.5rem_minmax(0,1fr)_5rem] sm:gap-x-5 sm:px-6 sm:text-[0.65rem]">
          <span>P</span>
          <span className="flex justify-between gap-3">
            <span className="text-race">Its call</span>
            <span>What happened</span>
          </span>
          <span className="text-right">Pts</span>
        </div>

        <div className="grid grid-cols-[2rem_minmax(0,1fr)_3.75rem] gap-x-3 px-3 sm:grid-cols-[2.5rem_minmax(0,1fr)_5rem] sm:gap-x-5 sm:px-6">
          {/* Positions */}
          <div aria-hidden className="flex flex-col">
            {rows.map((r) => (
              <span
                key={r.position}
                className="flex h-11 items-center font-mono text-sm text-ink-mute sm:h-12"
              >
                {r.position}
              </span>
            ))}
          </div>

          {/* The two layers and the handle */}
          <div
            ref={zone}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            className="relative cursor-ew-resize touch-pan-y select-none"
          >
            <Layer rows={rows} side="official" />
            <div
              aria-hidden
              className="absolute inset-0"
              style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
            >
              <Layer rows={rows} side="model" />
            </div>

            <div
              className="pointer-events-none absolute inset-y-[-0.5rem] w-px bg-ink/80"
              style={{ left: `${split}%` }}
            >
              <span
                role="slider"
                tabIndex={0}
                aria-label="Compare the model's call with the result"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(split)}
                aria-valuetext={`${Math.round(split)}% the model's call`}
                onKeyDown={onKeyDown}
                className="pointer-events-auto absolute top-1/2 left-0 flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-line-hi bg-bg text-ink shadow-[var(--shadow-panel-sm)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-race"
              >
                <svg aria-hidden viewBox="0 0 16 16" className="size-4">
                  <path
                    d="M6 4 2.5 8 6 12M10 4l3.5 4-3.5 4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </div>
          </div>

          {/* Points */}
          <div aria-hidden className="flex flex-col">
            {rows.map((r) => {
              const mark = MARKS[r.kind];
              return (
                <span
                  key={r.position}
                  className="flex h-11 items-center justify-end gap-2 font-mono text-sm tabular-nums sm:h-12"
                >
                  <span className={mark.tone}>{mark.glyph}</span>
                  <span className={r.points ? "text-ink" : "text-ink-mute"}>
                    {r.points ? `+${formatPoints(r.points)}` : "0"}
                  </span>
                </span>
              );
            })}
          </div>
        </div>
        <div className="h-4" />
      </div>
    </div>
  );
}

function Layer({
  rows,
  side,
}: {
  rows: LastRaceRow[];
  side: "model" | "official";
}) {
  const model = side === "model";
  return (
    <div
      aria-hidden
      className={`flex flex-col ${model ? "bg-[#140d13]" : "bg-[#0e1017]"}`}
    >
      {rows.map((r) => {
        const d = model ? r.model : r.official;
        return (
          <div
            key={r.position}
            className={`flex h-11 items-center gap-2.5 border-b border-line/60 px-2 last:border-b-0 sm:h-12 sm:gap-3 sm:px-3 ${
              model ? "" : "flex-row-reverse text-right"
            } ${r.kind === "exact" ? "bg-emerald-400/[0.07]" : ""}`}
          >
            <Who driver={d} />
          </div>
        );
      })}
    </div>
  );
}

function Who({ driver }: { driver: RowDriver | null }) {
  if (!driver) return <span className="text-ink-mute">—</span>;
  return (
    <>
      <span
        className="h-5 w-0.5 shrink-0"
        style={{ background: driver.color }}
      />
      <span className="hidden sm:block">
        <DriverAvatar
          driver={{
            driver_id: driver.id,
            code: driver.name.slice(0, 3).toUpperCase(),
            team_color: driver.color,
          }}
          size={28}
        />
      </span>
      <span className="truncate text-sm font-medium sm:text-[0.95rem]">
        {driver.name}
      </span>
    </>
  );
}

/** The same ten rows as a real table, for a screen reader. */
function AccessibleTable({
  rows,
  raceName,
}: {
  rows: LastRaceRow[];
  raceName: string;
}) {
  return (
    <table className="sr-only">
      <caption>
        The model&apos;s top 10 at the {raceName}, against the official result
      </caption>
      <thead>
        <tr>
          <th scope="col">Position</th>
          <th scope="col">Model</th>
          <th scope="col">Official</th>
          <th scope="col">Outcome</th>
          <th scope="col">Points</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.position}>
            <td>{r.position}</td>
            <td>{r.model?.name ?? "—"}</td>
            <td>{r.official?.name ?? "—"}</td>
            <td>{MARKS[r.kind].label}</td>
            <td>{r.points ?? 0}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
