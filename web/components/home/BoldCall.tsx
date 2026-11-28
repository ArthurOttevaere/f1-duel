import type { CSSProperties } from "react";
import { DriverAvatar } from "@/components/DriverChip";
import CountUp from "@/components/home/CountUp";
import { BANDS, RARITY_TIERS, bandFor } from "@/lib/bands";
import type { RowDriver } from "@/lib/lastRace";

/** Exact-position base points — GAME_DESIGN §2.2. */
export const EXACT_BASE = 10;

export type BoldCallData = {
  driver: RowDriver;
  position: number;
  /** The model's probability for that driver at that position, 0–1. */
  probability: number;
  raceName: string;
};

/** The multiplier a probability earns, as a number: "×1.5" → 1.5. */
export const multiplierOf = (p: number) =>
  Number(bandFor(p).mult.replace("×", ""));

/**
 * The call the model didn't make, as a ticket (DESIGN §7.20).
 *
 * Of the ten drivers who actually finished in the points at the last race,
 * this is the one the model gave the least chance of finishing exactly where
 * they did — the bold call that was there to be made. The ticket prints what
 * it would have paid: the model's own probability as a bar in the matrix's
 * band, the multiplier stamped on once the bar has run, and ten base points
 * running up to the product.
 *
 * Read off real rows, like everything on this page: the example is whatever
 * last Sunday's actually was, and it changes every time a race is scored.
 */
export default function BoldCall({ data }: { data: BoldCallData }) {
  const { driver, position, probability, raceName } = data;
  const mult = multiplierOf(probability);
  const pct = probability * 100;
  const pctLabel = pct < 1 ? "under 1" : Math.round(pct).toString();
  const band = bandFor(probability);

  return (
    <div className="w-[26rem] max-w-[calc(100vw-4rem)] sm:max-w-none">
      <article className="bold-ticket rounded-panel border border-line bg-[#11131b] px-5 pt-4 pb-5 shadow-[var(--shadow-panel)] sm:px-6">
        <p className="flex justify-between font-mono text-[0.6rem] tracking-[0.18em] text-ink-mute uppercase">
          <span>Exact call</span>
          <span>{raceName.replace(" Grand Prix", " GP")}</span>
        </p>

        <div className="mt-4 flex items-center gap-3">
          <DriverAvatar
            driver={{
              driver_id: driver.id,
              code: driver.name.slice(0, 3).toUpperCase(),
              team_color: driver.color,
            }}
            size={48}
          />
          <div className="min-w-0 flex-1">
            <p className="display truncate text-xl font-extrabold tracking-tight">
              {driver.name}
            </p>
            <p className="font-mono text-xs text-ink-mute">
              Called at P{position} · finished P{position}
            </p>
          </div>
          <span className="bold-stamp display rounded-control border-2 border-race px-2.5 py-1 text-2xl leading-none font-extrabold text-race">
            {band.mult}
          </span>
        </div>

        <div className="mt-5">
          <div className="flex items-baseline justify-between font-mono text-[0.65rem] text-ink-mute">
            <span className="tracking-[0.14em] uppercase">
              The model&apos;s chance
            </span>
            <span className="text-ink">{pctLabel}%</span>
          </div>
          <div className="mt-2 h-2 bg-line">
            <div
              className="bold-bar h-full"
              style={
                {
                  "--w": `${Math.max(1.5, Math.min(100, pct))}%`,
                  background: band.fill === BANDS[4].fill ? "var(--color-ink-mute)" : band.fill,
                } as CSSProperties
              }
            />
          </div>
        </div>

        <div aria-hidden className="stub-perf mt-6 mb-4" />

        <div className="flex items-end justify-between gap-4">
          <p className="font-mono text-xs text-ink-dim">
            {EXACT_BASE} pts × {mult}
          </p>
          <p className="font-mono text-5xl leading-none font-semibold">
            <CountUp to={EXACT_BASE * mult} duration={900} delay={900} />
          </p>
        </div>
      </article>

      {/* The rule, in four lines, with the ticket's line lit. */}
      <ul className="mt-5 flex flex-col gap-1.5 px-1" aria-label="The rarity multipliers">
        {RARITY_TIERS.map((t) => {
          const on = t.mult === band.mult;
          return (
            <li
              key={t.range}
              className={`flex items-center gap-3 font-mono text-xs ${on ? "text-ink" : "text-ink-mute"}`}
            >
              <span
                aria-hidden
                className="h-2.5 w-6 shrink-0 border border-line"
                style={{ background: t.fill }}
              />
              <span className="w-24 shrink-0">{t.range}</span>
              <span className={on ? "text-race" : ""}>{t.mult}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
