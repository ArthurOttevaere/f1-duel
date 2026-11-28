import CircuitTrace from "@/components/CircuitTrace";
import NextRaceCountdown from "@/components/NextRaceCountdown";
import { formatPoints } from "@/lib/format";
import type { CircuitTrace as Trace } from "@/lib/circuits";
import type { LastRace } from "@/lib/lastRace";
import type { NextRace } from "@/lib/nextRace";

/**
 * The hero's right-hand side from `lg` up: the next Grand Prix on a floating
 * glass card, and the model's last Sundays on a smaller one tucked under its
 * corner (DESIGN §6.3, §7.20).
 *
 * It replaced `HeroRaceCard`, the same facts set as a bare column — circuit,
 * rule, name, lap-board clock. The user asked for the hero to share the
 * chapters' direction, with "the circuit in a kind of floating card": so the
 * circuit is still the hero's one light, but it is now an object that sits
 * *on* the page, with a stats strip along its foot the way a sports tracker
 * shows a run — one clock among three numbers rather than the loudest thing
 * in the column.
 *
 * The second card is the opponent's form, read off real rows: its last four
 * scores, newest first, fading as they get older, over its season average and
 * best. It is the claim a challenger has to beat, placed where the eye lands
 * after the headline.
 *
 * Not a link, either of them — the two buttons a few centimetres away already
 * go where these would.
 */
export default function HeroFloat({
  trace,
  race,
  last,
  className = "",
}: {
  trace: Trace;
  race: NextRace;
  last: LastRace | null;
  className?: string;
}) {
  const recent = last?.recent ?? [];
  const form = last?.form ?? null;

  return (
    <div className={`relative pl-14 ${className}`}>
      {/* ── The race ── */}
      <figure className="float-card relative ml-auto w-full max-w-[30rem] overflow-hidden p-6">
        <div className="flex items-center justify-between font-mono text-[0.6rem] tracking-[0.2em] text-ink-mute uppercase">
          <span>Next · Round {race.round}</span>
          <span className="flex items-center gap-2 text-ink-dim">
            <span aria-hidden className="live-dot size-1.5 rounded-full bg-race" />
            Open for calls
          </span>
        </div>

        <CircuitTrace trace={trace} interactive className="mt-5 px-4" />

        <figcaption className="mt-5">
          <p className="display text-2xl leading-tight font-extrabold tracking-tight">
            {race.name}
          </p>
          <p className="mt-1 font-mono text-[0.65rem] tracking-[0.18em] text-ink-mute uppercase">
            {trace.location}
          </p>
        </figcaption>

        <dl className="mt-5 grid grid-cols-[1.6fr_1fr_1fr] divide-x divide-line border-t border-line pt-4">
          <Stat label="Lights out">
            <NextRaceCountdown to={race.race_at} variant="clock" />
          </Stat>
          <Stat label="Corners">{trace.corners}</Stat>
          <Stat label="Round">{race.round}</Stat>
        </dl>
      </figure>

      {/* ── The opponent's form ── */}
      {recent.length > 0 && (
        <aside
          aria-label="The model's recent scores"
          // Over the circuit's left edge — a drawing, never a line of text.
          className="float-card float-card--solid float-bob absolute top-24 left-0 w-56 p-4"
        >
          <p className="font-mono text-[0.6rem] tracking-[0.2em] text-ink-mute uppercase">
            The model, lately
          </p>
          <ol className="mt-3 flex flex-col gap-1.5">
            {recent.map((r, i) => (
              <li
                key={r.round}
                className="flex items-baseline justify-between gap-3 rounded-control bg-glass px-2.5 py-1.5"
                // Newest first, older ones fading: a stack, not a table.
                style={{ opacity: [1, 0.66, 0.42, 0.24][i] ?? 0.2 }}
              >
                <span className="truncate text-xs text-ink-dim">
                  <span className="font-mono text-ink-mute">R{r.round}</span>{" "}
                  {r.name.replace(" Grand Prix", "")}
                </span>
                <span className="font-mono text-sm font-semibold tabular-nums">
                  {formatPoints(r.total)}
                </span>
              </li>
            ))}
          </ol>
          {form && (
            <p className="mt-3 border-t border-line pt-3 font-mono text-[0.6rem] tracking-[0.12em] text-ink-mute uppercase">
              Avg{" "}
              <span className="text-ink">
                {formatPoints(Number(form.average.toFixed(1)))}
              </span>
              {form.best && (
                <>
                  {" "}· best <span className="text-ink">{formatPoints(form.best.points)}</span>
                </>
              )}
            </p>
          )}
        </aside>
      )}
    </div>
  );
}

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="px-3 first:pl-0 last:pr-0">
      <dt className="font-mono text-[0.55rem] tracking-[0.18em] text-ink-mute uppercase">
        {label}
      </dt>
      <dd className="mt-1.5 font-mono text-lg font-semibold tabular-nums">
        {children}
      </dd>
    </div>
  );
}
