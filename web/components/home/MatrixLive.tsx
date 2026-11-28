import type { CSSProperties } from "react";
import CountUp from "@/components/home/CountUp";
import { bandFor } from "@/lib/bands";
import type { GridDriver } from "@/components/ProbabilityGrid";

const ROWS = 10;
const COLS = 10;

/**
 * The model's matrix, filling in as it arrives (DESIGN §7.20).
 *
 * It replaces `ProbabilityShot`, the same grid as a still crop. Two things now
 * happen in it, both read off the real rows of the last race the model played:
 *
 * 1. **The simulation lands.** Cells take their band from the top-left corner
 *    outwards, the way ten thousand runs pile up into a distribution — a
 *    staggered CSS transition keyed off the enclosing `Reveal`'s `[data-in]`,
 *    so it costs no JavaScript.
 * 2. **Then it plays.** The rows are in the order the model filed, so its top
 *    10 is the diagonal — and the diagonal is ringed, one cell at a time,
 *    once the grid has filled. The picture *is* the sentence beside it: it
 *    reads the grid, then it picks.
 *
 * The bands are the game's multiplier tiers (`lib/bands.ts`), so the pale
 * cells are exactly where a player's points are.
 */
export default function MatrixLive({
  drivers: all,
  raceName,
}: {
  drivers: GridDriver[];
  raceName: string;
}) {
  const drivers = all.slice(0, ROWS);
  if (drivers.length === 0) return null;

  return (
    <div className="w-[34rem] max-w-[calc(100vw-4rem)] sm:max-w-none">
      <span className="sr-only">
        The model&apos;s probability matrix for the {raceName}: for each driver,
        how often the simulation put them in each position, with the ten
        positions it played ringed. The readable version is on the model page.
      </span>

      <div aria-hidden>
        <div className="mb-4 flex items-baseline justify-between gap-4 font-mono text-xs">
          <span className="tracking-[0.2em] text-ink-dim uppercase">
            {raceName.replace(" Grand Prix", " GP")}
          </span>
          <span className="text-ink-mute">
            <CountUp to={10000} duration={1600} className="text-ink" /> runs
          </span>
        </div>

        <div
          className="grid gap-px font-mono text-[0.65rem] tabular-nums"
          style={{
            gridTemplateColumns: `2.75rem repeat(${COLS}, minmax(1.75rem, 1fr))`,
          }}
        >
          <span />
          {Array.from({ length: COLS }, (_, i) => (
            <span
              key={`h${i}`}
              className="pb-1.5 text-center text-[0.6rem] tracking-[0.1em] text-ink-mute"
            >
              P{i + 1}
            </span>
          ))}

          {drivers.map((d, r) => (
            <Row key={d.driverId} driver={d} row={r} />
          ))}
        </div>
      </div>
    </div>
  );
}

function Row({ driver, row }: { driver: GridDriver; row: number }) {
  return (
    <>
      <span className="flex items-center gap-1.5 pr-2 text-ink-dim">
        <span
          className="h-3 w-0.5 shrink-0"
          style={{ background: driver.color ?? "var(--color-ink-mute)" }}
        />
        {driver.code}
      </span>
      {Array.from({ length: COLS }, (_, c) => {
        const p = driver.probs[c] ?? 0;
        const picked = c === row;
        return (
          <span
            key={c}
            className={`mx-cell py-1.5 text-center text-ink ${picked ? "mx-pick" : ""}`}
            style={
              {
                "--fill": bandFor(p).fill,
                // Outwards from the corner: distance along both axes.
                "--d": `${(row + c) * 45}ms`,
                // The diagonal is ringed in order once everything has landed.
                "--pd": `${1100 + row * 140}ms`,
              } as CSSProperties
            }
          >
            {p >= 0.01 ? Math.round(p * 100) : ""}
          </span>
        );
      })}
    </>
  );
}
