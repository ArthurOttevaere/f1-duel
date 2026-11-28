"use client";

import { useEffect, useRef, useState } from "react";
import { DriverAvatar } from "@/components/DriverChip";
import { shortName } from "@/lib/format";
import { driverColor } from "@/lib/teams";
import { useInView, usePrefersReducedMotion } from "@/lib/useInView";
import type { Driver } from "@/lib/types";

/** One slot every this many ms, then the board holds locked, then it clears. */
const STEP_MS = 620;
const HOLD_MS = 2800;
/** Row height + gap, in px — the cursor moves by exactly one of these. */
const PITCH = 50;

/**
 * The pick board, playing itself (DESIGN §7.20).
 *
 * It replaces `PickBoardShot`, which was the same markup frozen half-filled.
 * Frozen, it asked the reader to imagine the gesture; running, it *is* the
 * gesture — a pointer drops ten drivers into ten slots, the rail fills, and
 * the board locks the way it does at lights out. Then it clears and starts
 * again, while it is on screen and only then.
 *
 * The order is the last race's real top 10. The model is not in this picture
 * — this is the player's side of the duel.
 *
 * Reduced motion gets the finished, locked board and no pointer.
 */
export default function PickBoardLive({
  drivers,
  raceName,
}: {
  drivers: Driver[];
  raceName: string | null;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref);
  const reduced = usePrefersReducedMotion();
  const total = drivers.length;
  // `cycle` re-keys the filled rows so each pass replays their entrance.
  const [state, setState] = useState({ step: 0, cycle: 0 });

  const running = visible && !reduced && total > 0;

  useEffect(() => {
    if (!running) return;
    const { step } = state;
    const id = setTimeout(
      () =>
        setState((s) =>
          s.step >= total
            ? { step: 0, cycle: s.cycle + 1 }
            : { step: s.step + 1, cycle: s.cycle },
        ),
      step >= total ? HOLD_MS : step === 0 ? 700 : STEP_MS,
    );
    return () => clearTimeout(id);
  }, [running, state, total]);

  const step = reduced ? total : state.step;
  const locked = total > 0 && step >= total;

  return (
    <div ref={ref} className="w-[30rem] max-w-[calc(100vw-4rem)] sm:max-w-none">
      <p className="sr-only">
        The prediction board on a race weekend: ten numbered slots you fill by
        dragging drivers into order, locked when the race starts.
      </p>
      <div aria-hidden>
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <span className="font-mono text-xs tracking-[0.2em] text-ink-dim uppercase">
            Your top 10{raceName ? ` · ${raceName.replace(" Grand Prix", " GP")}` : ""}
          </span>
          <span
            className={`font-mono text-xs tabular-nums transition-colors ${
              locked ? "text-race" : "text-ink-mute"
            }`}
          >
            {locked ? "Locked · lights out" : `${step}/10`}
          </span>
        </div>

        <div className="mb-3 flex gap-1">
          {Array.from({ length: 10 }, (_, i) => (
            <span
              key={i}
              className={`h-1 flex-1 transition-colors duration-300 ${
                i < step ? "bg-race" : "bg-line"
              }`}
            />
          ))}
        </div>

        <ol className="relative flex flex-col gap-1.5">
          {Array.from({ length: 10 }, (_, i) => {
            const d = i < step ? drivers[i] : null;
            const open = !locked && i === step;
            return (
              <li
                key={i}
                className={`flex h-11 items-center gap-3 rounded-control border px-3 transition-colors duration-300 ${
                  d
                    ? "border-line bg-glass"
                    : open
                      ? "border-dashed border-race/70 bg-race/5"
                      : "border-dashed border-line"
                }`}
              >
                <span
                  className={`w-7 shrink-0 font-mono text-sm ${
                    open ? "text-race" : "text-ink-mute"
                  }`}
                >
                  P{i + 1}
                </span>
                {d ? (
                  <span
                    key={`${state.cycle}-${i}`}
                    className="slot-drop flex min-w-0 flex-1 items-center gap-3"
                  >
                    <span
                      className="h-6 w-1 shrink-0"
                      style={{ background: driverColor(d) }}
                    />
                    <DriverAvatar driver={d} size={28} />
                    <span className="truncate text-sm font-medium">
                      {shortName(d.driver_id)}
                    </span>
                    <span className="hidden truncate text-xs text-ink-mute sm:inline">
                      {d.team}
                    </span>
                    <span className="ml-auto text-ink-mute">
                      {locked ? (
                        <svg viewBox="0 0 16 16" className="size-3.5">
                          <path
                            d="M5 7V5a3 3 0 0 1 6 0v2M4 7h8v6H4z"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.4"
                            strokeLinejoin="round"
                          />
                        </svg>
                      ) : (
                        <svg viewBox="0 0 16 16" className="size-4">
                          <path
                            d="M3 5h10M3 8h10M3 11h10"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            fill="none"
                          />
                        </svg>
                      )}
                    </span>
                  </span>
                ) : (
                  <span className="flex-1 text-sm text-ink-mute">
                    {open ? "Choose a driver…" : ""}
                  </span>
                )}
              </li>
            );
          })}

          {/* The pointer rides the open slot. Hidden once the board locks. */}
          {running && (
            <svg
              viewBox="0 0 24 24"
              className="pointer-events-none absolute right-16 size-6 drop-shadow-[0_4px_10px_rgb(0_0_0/0.6)] transition-[transform,opacity] duration-500 ease-out-strong"
              style={{
                top: 0,
                transform: `translateY(${Math.min(step, 9) * PITCH + 18}px)`,
                opacity: locked ? 0 : 1,
              }}
            >
              <path
                d="M5 3l14 8-6.2 1.6L10 19z"
                fill="#f4f6fa"
                stroke="#0a0b10"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </ol>
      </div>
    </div>
  );
}
