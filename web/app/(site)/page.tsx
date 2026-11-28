import Link from "next/link";
import Arrow from "@/components/Arrow";
import NextRaceLine from "@/components/NextRaceLine";
import HeroReveal from "@/components/home/HeroReveal";
import NextRaceCountdown from "@/components/NextRaceCountdown";
import BoldCall, { multiplierOf, type BoldCallData } from "@/components/home/BoldCall";
import { ChapterHead, FeatureRow, Stage } from "@/components/home/Chapter";
import ChapterIndex from "@/components/home/ChapterIndex";
import FinishCard from "@/components/home/FinishCard";
import CountUp from "@/components/home/CountUp";
import CallChart from "@/components/home/CallChart";
import MatrixLive from "@/components/home/MatrixLive";
import PickBoardLive from "@/components/home/PickBoardLive";
import Reveal from "@/components/home/Reveal";
import { latestMatrix } from "@/lib/latestMatrix";
import { loadLastRace, type LastRace } from "@/lib/lastRace";
import { formatPoints } from "@/lib/format";
import { circuitTrace } from "@/lib/circuits";
import { nextRace } from "@/lib/nextRace";
import type { Driver } from "@/lib/types";

/** The chapters' common width: wider than the old 64rem sections, because a
 *  feature row is text *and* a stage, and the stage wants the room. */
const CHAPTER = "mx-auto w-[min(72rem,calc(100%-2rem))] scroll-mt-24 py-24 sm:py-32";

/**
 * The boldest exact call that was there to be made at the last race: of the
 * ten drivers who finished in the points, the one the model gave the least
 * chance of finishing exactly where they did. Null when the matrix on file is
 * not that race's (a weekend in progress), or when even the longest shot was a
 * favourite — a ×1 ticket would argue the opposite of the chapter it sits in.
 */
function boldestCall(
  last: LastRace | null,
  matrix: Awaited<ReturnType<typeof latestMatrix>>,
): BoldCallData | null {
  if (!last || !matrix || matrix.race.round !== last.race.round) return null;
  const probs = new Map(matrix.drivers.map((d) => [d.driverId, d.probs]));
  let best: BoldCallData | null = null;
  for (const r of last.rows) {
    const d = r.official;
    const p = d ? probs.get(d.id)?.[r.position - 1] : undefined;
    if (!d || p === undefined) continue;
    if (!best || p < best.probability)
      best = { driver: d, position: r.position, probability: p, raceName: last.race.name };
  }
  return best && multiplierOf(best.probability) >= 2 ? best : null;
}

export default async function Home() {
  // Both reads are request-cached and shared with the components below, so
  // the hero only points down at proof that exists and only draws a circuit
  // the calendar actually has.
  const lastRace = await loadLastRace();
  const race = await nextRace();
  const trace = circuitTrace(race?.circuit);
  const matrix = await latestMatrix();
  const bold = boldestCall(lastRace, matrix);
  // The live board plays the last race's real top 10, in order.
  const byId = new Map((lastRace?.roster ?? []).map((d) => [d.driver_id, d]));
  const boardOrder = (lastRace?.official ?? [])
    .map((id) => byId.get(id))
    .filter((d): d is Driver => Boolean(d));

  return (
    <>
      {/* ─── Hero ─────────────────────────────────────────────────────── */}
      {/* Two compositions (DESIGN §6.3, §1.5).

          **From `lg` up, centred, with a stage under it.** The race line,
          the headline across the width, the two buttons, then `HeroReveal`:
          a blacked-out F1 car under red light, the model's numbers pinned to
          it. It replaced a two-column hero (text left, a glass race card
          right) that the user found static — "trop figé et peu engageant".
          The centred head is the title of a picture now, not a paragraph
          beside one.

          **Below `lg`, the phone hero the user chose in August (variant A):**
          one light, the headline, one button and a link, a cue at the foot of
          the screen — left-aligned, no circuit. Only its ground changed. */}
      <section className="relative flex min-h-svh flex-col justify-center overflow-hidden px-4 pt-36 pb-32 sm:pt-24 sm:pb-24 lg:block lg:min-h-0 lg:pt-36 lg:pb-0">
        {/* The ground: a horizon of race-red light from below, a cooler wash
            from above. The grid and the blurred ghost circuit are gone. */}
        <div className="hero-sky" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-bg lg:hidden" />

        <div className="relative mx-auto flex w-[min(48rem,100%)] flex-col items-start lg:w-[min(62rem,100%)] lg:items-center lg:text-center">
          <NextRaceLine
            race={race}
            hasTrace={Boolean(trace)}
            className="rise-in mb-6 sm:mb-5"
          />

          {/* The race line — the one line above the headline from `lg` up.
              Not a pill: a capsule with a coloured badge inside it is the
              most generated shape a hero has (the user's word: "IA"). This
              is a caption off a timing screen — two hairlines, a red tick
              like the start line on the circuit, the clock in tabular
              figures. */}
          {race && trace && (
            <p className="rise-in mb-9 hidden w-full max-w-2xl items-center gap-4 font-mono text-[0.68rem] tracking-[0.2em] text-ink-mute uppercase lg:flex">
              <span aria-hidden className="h-px flex-1 bg-gradient-to-r from-transparent to-line-hi" />
              <span className="text-ink-dim">
                R{race.round} · {race.name}
              </span>
              <span aria-hidden className="h-3 w-0.5 bg-race" />
              <span>
                Lights out{" "}
                <NextRaceCountdown
                  to={race.race_at}
                  variant="clock"
                  className="ml-1 text-[0.8rem] tracking-[0.08em] text-ink"
                />
              </span>
              <span aria-hidden className="h-px flex-1 bg-gradient-to-l from-transparent to-line-hi" />
            </p>
          )}

          <h1 className="display rise-in rise-in-2 text-4xl leading-[1.05] font-extrabold tracking-tight sm:text-6xl sm:leading-[1.02] lg:text-7xl lg:leading-[1]">
            Beat the model.
            <br />
            {/* F-2: the stencil. A pit board, not a gradient. */}
            <span className="hero-outline">Every single Sunday.</span>
          </h1>

          <p className="rise-in rise-in-3 mt-7 max-w-xl text-base leading-relaxed text-ink-dim sm:mt-6 sm:text-lg">
            Predict the top 10 of every Grand Prix and go head-to-head with a
            machine-learning model — all season long. Bold calls score big.
            Safe ones don&apos;t.
          </p>

          {/* Below `sm` the secondary is a link under the primary (§7.9); from
              `sm` up both are buttons, side by side. */}
          <div className="rise-in rise-in-4 mt-12 flex w-full flex-col items-start gap-5 sm:mt-10 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
            {/* The primary is two parts, like a pit board: the label, and
                the arrow in its own darker cell that slides on hover while a
                band of light crosses the paint. */}
            <Link
              href="/game"
              className="pressable btn-race cta-split group w-full sm:w-auto"
            >
              <span className="flex-1 px-8 py-4 text-center text-base font-semibold sm:py-3.5">
                Play F1 Duel
              </span>
              <span aria-hidden className="cta-split-cell">
                <Arrow className="size-5 group-hover:translate-x-1" />
              </span>
            </Link>
            <Link
              href="/model"
              className="pressable group inline-flex items-center gap-2 text-base font-semibold text-race sm:hidden"
            >
              <span className="group-hover:underline">Explore the model</span>
              <Arrow />
            </Link>
            {/* The secondary carries the model's mark — a corner of its
                matrix with the played diagonal — which lights on hover. */}
            <Link
              href="/model"
              className="pressable glass-chip group hidden items-center gap-3 rounded-control px-7 py-3.5 text-base font-semibold text-ink transition-colors hover:border-line-hi sm:inline-flex"
            >
              <svg aria-hidden viewBox="0 0 15 15" className="size-4 text-ink-mute transition-colors duration-200 group-hover:text-race">
                {[0, 1, 2].flatMap((r) =>
                  [0, 1, 2].map((c) => (
                    <rect
                      key={`${r}${c}`}
                      x={c * 5.25}
                      y={r * 5.25}
                      width="4.25"
                      height="4.25"
                      fill="currentColor"
                      opacity={r === c ? 1 : 0.28}
                    />
                  )),
                )}
              </svg>
              Explore the model
            </Link>
          </div>
        </div>

        {/* The car, under the lights (DESIGN §6.3). From `lg` up only: the
            phone hero is the composition chosen in August. */}
        <div className="relative mt-8 hidden lg:block">
          <HeroReveal
            callouts={[
              {
                x: 55,
                y: 4,
                dir: "up",
                side: "left",
                value: "10,000",
                label: "race simulations a Grand Prix",
              },
              ...(lastRace?.form
                ? [
                    {
                      x: 87,
                      y: 9,
                      dir: "up" as const,
                      side: "left" as const,
                      value: `${formatPoints(Number(lastRace.form.average.toFixed(1)))} pts`,
                      label: lastRace.form.best
                        ? `its average · best ${formatPoints(lastRace.form.best.points)}`
                        : "its average a race",
                    },
                  ]
                : []),
              {
                x: 4.5,
                y: 62,
                dir: "down",
                side: "right",
                value: "8 seasons",
                label: "of Formula 1 in its training",
              },
              ...(lastRace?.field && lastRace.field.players > 0
                ? [
                    {
                      x: 47,
                      y: 66,
                      dir: "down" as const,
                      side: "right" as const,
                      value: `${lastRace.field.beat} of ${lastRace.field.players}`,
                      label: `players beat it at ${lastRace.race.name.replace(" Grand Prix", "")}`,
                    },
                  ]
                : []),
            ]}
            caption="The opponent · its call stays under cover until lights out"
          />
        </div>

        {/* The foot of the phone hero, and the one thing that says the page
            continues. From `lg` up the stage running off the fold says it.
            The offset carries `env(safe-area-inset-bottom)` for the iPhone's
            home indicator. */}
        <Link
          href="#chapters"
          className="rise-in rise-in-5 group absolute inset-x-0 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] mx-auto flex w-fit flex-col items-center gap-2 px-4 text-center sm:bottom-10 sm:gap-2.5 lg:hidden"
        >
          <span className="font-mono text-[0.65rem] tracking-[0.18em] text-ink-mute uppercase transition-colors group-hover:text-ink-dim sm:text-ink-dim sm:group-hover:text-ink">
            <span className="sm:hidden">Scroll down</span>
            <span className="hidden sm:inline">
              {lastRace?.form ? (
                <>
                  It averages {formatPoints(Number(lastRace.form.average.toFixed(1)))} a
                  Grand Prix
                  {lastRace.form.best && (
                    <>
                      {" "}· best {formatPoints(lastRace.form.best.points)} at the{" "}
                      {lastRace.form.best.raceName.replace(" Grand Prix", "")} GP
                    </>
                  )}
                </>
              ) : (
                <>How the duel works</>
              )}
            </span>
          </span>
          <svg
            aria-hidden
            viewBox="0 0 16 16"
            className="size-5 text-race transition-transform group-hover:translate-y-0.5 sm:size-4 sm:text-ink-mute"
          >
            <path
              d="M8 3v9m0 0 4-4m-4 4-4-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Link>
      </section>

      {/* ─── The chapters ─────────────────────────────────────────────── */}
      {/* Everything under the hero is one sheet laid over it (DESIGN §7.20):
          an index, then four chapters — predict, the model, the proof,
          the score — each a centred head and a row of text against a stage
          where the real thing is being played. */}
      <div id="chapters" className="home-sheet scroll-mt-16 lg:-mt-6">
        <ChapterIndex />

        {/* ── Predict ── */}
        <section id="predict" className={CHAPTER}>
          <ChapterHead
            tag="Predict"
            title={
              <>
                Ten drivers. One order.
                <br />
                Every Grand Prix.
              </>
            }
            lede="Call the finishing order before the race. The model calls its own. Same race, same rules, no excuses."
          />
          <div className="mt-16 sm:mt-24">
            <FeatureRow
              label="The board"
              title="Drag your top 10 into order"
              body="Every race weekend the board opens. Fill it on your phone in a minute, or agonise over it all Saturday night."
              points={[
                "Free to change until the lights go out on Sunday — then it locks, for you and the model alike.",
                "Vote the Driver of the Day for +5, and bet on a safety car for +8.",
                "Pick the world champions before it's obvious, and settle the season in a private league.",
              ]}
              action={
                <Link
                  href="/game"
                  className="pressable btn-race inline-block px-7 py-3 text-sm font-semibold"
                >
                  Make your call
                </Link>
              }
              stage={
                <Stage glow="top-right" className="flex justify-center">
                  <PickBoardLive
                    drivers={boardOrder}
                    raceName={lastRace?.race.name ?? null}
                  />
                </Stage>
              }
            />
          </div>
        </section>

        {/* ── The model ── */}
        <section id="opponent" className={CHAPTER}>
          <ChapterHead
            tag="The model"
            title="It runs the race ten thousand times before you do"
            lede={"A machine-learning ensemble trained on eight seasons of Formula\u00a01. It doesn't guess the race — it reads the odds of every finish."}
          />
          <div className="mt-16 sm:mt-24">
            <FeatureRow
              flip
              label="The matrix"
              title="Then it plays the odds"
              body="For every driver, how often they finished in each position. That grid is the whole game."
              points={[
                "It files the top 10 that maximises its own score — the ringed diagonal.",
                "Its entry is locked after qualifying, and held behind the same lock as yours.",
                "Your multiplier is read straight out of the same numbers.",
              ]}
              action={
                <Link
                  href="/model"
                  className="pressable group inline-flex items-center gap-2 text-sm font-semibold text-race"
                >
                  <span className="group-hover:underline">
                    See how it read the last race
                  </span>
                  <Arrow />
                </Link>
              }
              stage={
                matrix ? (
                  <Stage glow="bottom-left" className="flex justify-center">
                    <MatrixLive
                      drivers={matrix.drivers}
                      raceName={matrix.race.name}
                    />
                  </Stage>
                ) : null
              }
            />
          </div>
        </section>

        {/* ── The proof ── */}
        {lastRace && (
          <section id="last-race" className={CHAPTER}>
            <ChapterHead
              tag={<>The last race · Round {lastRace.race.round}</>}
              title={<>The {lastRace.race.name}, called and answered</>}
              lede={`Left, the ten it filed before the race. Right, where each of them really finished. A flat line is an exact call${
                lastRace.exact > 0
                  ? "."
                  : " — and this time there wasn't one: every point it took, it took by being close."
              }`}
            />
            <Reveal className="mt-14 sm:mt-20">
              <CallChart rows={lastRace.rows} raceName={lastRace.race.name} />
            </Reveal>
            <Reveal className="mt-8 flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="font-mono text-[0.6rem] tracking-[0.14em] text-ink-mute uppercase">
                  Model total
                </p>
                <p className="mt-1.5 max-w-md text-sm text-ink-dim">
                  {lastRace.top10} of its 10 finished in the top 10 ·{" "}
                  {lastRace.withinOne} within a place · {lastRace.exact} on the
                  nose. Nothing here is a mock-up: it is the entry it filed,
                  scored by the same rules as yours.
                </p>
              </div>
              <p className="font-mono text-6xl leading-none font-semibold sm:text-7xl">
                <CountUp to={lastRace.total} format="points" />
              </p>
            </Reveal>
            <Reveal className="mt-10 flex flex-col items-start gap-4 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-lg font-semibold tracking-tight sm:text-xl">
                Could you have done better?
              </p>
              <div className="flex flex-wrap items-center gap-5">
                <Link
                  href="/game"
                  className="pressable btn-race px-7 py-3 text-sm font-semibold"
                >
                  Play the next duel
                </Link>
                <Link
                  href={`/game/races/${lastRace.race.round}`}
                  className="group flex items-center gap-2 text-sm font-semibold text-ink-dim transition-colors hover:text-ink"
                >
                  <span className="group-hover:underline">See the full race</span>
                  <Arrow />
                </Link>
              </div>
            </Reveal>
          </section>
        )}

        {/* ── Score ── */}
        <section id="score" className={CHAPTER}>
          <ChapterHead
            tag="Score"
            title="Boldness pays"
            lede="Every correct call scores. The less the model believed in it, the more it multiplies. Parroting the favourites won't cut it."
          />
          <div className="mt-16 sm:mt-24">
            <FeatureRow
              label={bold ? "The call it didn't make" : "The rule"}
              title={
                bold ? (
                  <>
                    {bold.driver.name}, P{bold.position}, at the{" "}
                    {bold.raceName.replace(" Grand Prix", " GP")}
                  </>
                ) : (
                  "Ten points, times the long odds"
                )
              }
              body={
                bold
                  ? `The model gave that ${
                      bold.probability < 0.01
                        ? "under 1"
                        : Math.round(bold.probability * 100)
                    }%. Called exactly, it was worth ${
                      10 * multiplierOf(bold.probability)
                    } points — ${multiplierOf(bold.probability)} times what a favourite pays.`
                  : "An exact call is worth ten points, and the multiplier is the model's own doubt about it."
              }
              points={[
                "Exact position: 10 points. One place off: 5. Elsewhere in the top 10: 2.",
                "The multiplier is for exact calls only, read from the model's odds at the lock.",
                "Copy the favourites and you get the model's score. Beat it with a read it didn't make.",
              ]}
              action={
                <Link
                  href="/rules#scoring"
                  className="pressable group inline-flex items-center gap-2 text-sm font-semibold text-race"
                >
                  <span className="group-hover:underline">What a call is worth</span>
                  <Arrow />
                </Link>
              }
              stage={
                bold ? (
                  <Stage glow="top-left" className="flex justify-center">
                    <BoldCall data={bold} />
                  </Stage>
                ) : null
              }
            />
          </div>
        </section>

        {/* ── The finish ── */}
        <section className="mx-auto w-[min(72rem,calc(100%-2rem))] pt-8 pb-8">
          <Reveal>
            <FinishCard race={race} trace={trace} />
          </Reveal>
        </section>
      </div>
    </>
  );
}
