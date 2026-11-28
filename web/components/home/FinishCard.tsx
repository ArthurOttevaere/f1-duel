import Link from "next/link";
import Arrow from "@/components/Arrow";
import CircuitTrace from "@/components/CircuitTrace";
import NextRaceCountdown from "@/components/NextRaceCountdown";
import type { CircuitTrace as Trace } from "@/lib/circuits";
import type { NextRace } from "@/lib/nextRace";

/**
 * The end of the home page: the next race as the last thing on it, and the
 * one button that matters, set as a card the footer's chequered edge runs
 * straight under (DESIGN §7.20).
 *
 * It replaced a centred tag + headline + clock + button floating in empty
 * space, which ended the page on a whisper. This is the page's finish line:
 * the circuit large and lit, the clock as the lap board, and copy that says
 * what happens when you press the button.
 *
 * Between calendars there is no race to point at, and the card says so
 * instead of counting down to nothing.
 */
export default function FinishCard({
  race,
  trace,
}: {
  race: NextRace | null;
  trace: Trace | null;
}) {
  return (
    <div className="finish-card relative overflow-hidden px-6 py-12 sm:px-12 sm:py-16">
      {/* The circuit again, huge and blurred, bleeding off the card's right
          edge — the same motion as behind the hero, so the page ends where it
          began. */}
      {trace && (
        <svg
          aria-hidden
          viewBox={`0 0 ${trace.width} ${trace.height}`}
          className="finish-ghost"
        >
          <path
            d={trace.path}
            fill="none"
            stroke="var(--color-race)"
            strokeWidth={Math.max(trace.width, trace.height) * 0.035}
            strokeLinejoin="round"
          />
        </svg>
      )}

      <div
        className={`relative grid items-center gap-12 ${
          race && trace ? "lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16" : ""
        }`}
      >
        <div>
          <p className="flex items-center gap-2 font-mono text-[0.65rem] tracking-[0.2em] text-ink-dim uppercase">
            <span aria-hidden className="live-dot size-1.5 rounded-full bg-race" />
            {race
              ? `Round ${race.round}${trace ? ` · ${trace.location}` : ""} · open for calls`
              : "Between seasons"}
          </p>
          <h2 className="display mt-5 text-[2.25rem] leading-[1.02] font-extrabold tracking-tight sm:text-6xl">
            {race ? (
              <>
                Your call.
                <br />
                <span className="hero-outline">{race.name.replace(" Grand Prix", " GP")}.</span>
              </>
            ) : (
              <>
                Beat the model
                <br />
                <span className="hero-outline">next season.</span>
              </>
            )}
          </h2>
          <p className="mt-6 max-w-md leading-relaxed text-ink-dim">
            {race
              ? "Ten drivers, in order, before the lights go out. The model has already done its homework — it files right after qualifying."
              : "The calendar is being drawn. Your account, your leagues and your season's record are waiting for the first race."}
          </p>

          {race && (
            <div className="mt-8 lg:hidden">
              <p className="font-mono text-[0.6rem] tracking-[0.2em] text-ink-mute uppercase">
                Lights out in
              </p>
              <NextRaceCountdown to={race.race_at} className="mt-2" />
            </div>
          )}

          <div className="mt-10 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-6">
            <Link
              href="/game"
              className="pressable btn-race px-9 py-4 text-base font-semibold"
            >
              Make your call
            </Link>
            <Link
              href="/rules"
              className="pressable group inline-flex items-center gap-2 text-sm font-semibold text-ink-dim transition-colors hover:text-ink"
            >
              <span className="group-hover:underline">How it&apos;s scored</span>
              <Arrow />
            </Link>
          </div>
        </div>

        {race && trace && (
          <div className="hidden lg:block">
            <CircuitTrace trace={trace} className="mx-auto max-w-sm" />
            <div className="mt-8 flex flex-col items-center">
              <p className="font-mono text-[0.6rem] tracking-[0.2em] text-ink-mute uppercase">
                Lights out in
              </p>
              <NextRaceCountdown to={race.race_at} className="mt-2" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
