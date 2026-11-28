import Link from "next/link";
import Arrow from "@/components/Arrow";
import NextRaceLine from "@/components/NextRaceLine";
import HeroFloat from "@/components/home/HeroFloat";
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
      {/* Two columns from `lg` up, and the text is left-aligned at every
          width. Centred-everything was the shape this page had, and it is the
          shape every generated landing page has; a headline that starts on a
          margin reads as typeset rather than as centred-by-default. Below
          `lg` the trace drops under the buttons as a band. */}
      {/* ── The phone hero is a different composition, not a narrower one ──
          It used to stack five blocks of type on three layers of decoration
          inside one screen: eyebrow, two lines of display, three lines of
          body, two full-width buttons and a cue, over the circuit trace, the
          grid and the glow. The trace was the worst of it — on a phone it has
          no column of its own, so it bled in from the top-right corner and
          arrived *behind* the first line anyone reads.

          Below `lg` there is now one light and nothing else. The type gets the
          screen, and the air it needs; the trace keeps its column from `lg`
          up, where it was always the right idea. */}
      <section className="relative flex min-h-svh flex-col justify-center overflow-hidden px-4 pt-36 pb-32 sm:pt-24 sm:pb-24">
        {/* One source of light at every width — the glow when the phone (or a
            season between calendars) has no trace to be lit by, the trace's
            own glow from `lg` up. A section lit by nothing reads as unfinished
            rather than as restrained. */}
        <div className={trace ? "page-glow lg:hidden" : "page-glow"} />
        {/* Telemetry, not atmosphere — and on a 390px screen it is a third
            texture behind type that already has to share with a glow. */}
        <div className="hero-grid hidden sm:block" />
        {/* The circuit once more, blurred and huge behind the floating card:
            the hero's motion, drawn from its own asset (DESIGN §6.3). */}
        {trace && (
          <svg
            aria-hidden
            viewBox={`0 0 ${trace.width} ${trace.height}`}
            className="hero-ghost hidden lg:block"
          >
            <path
              d={trace.path}
              fill="none"
              stroke="var(--color-race)"
              strokeWidth={Math.max(trace.width, trace.height) * 0.03}
              strokeLinejoin="round"
            />
          </svg>
        )}
        {/* Fade the bottom to the page background so the trace's glow is never
            cut at the transition into the next section. Eight rem, and no
            more: it was tried at fourteen and fourteen reaches far enough up
            to dim the grid, which is half of what dresses the hero. */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-bg" />

        {/* Two columns only when there is a second column to fill. Between
            seasons the grid collapses to one and the text takes the width it
            wants, instead of hugging the left of an empty half. */}
        <div
          className={`mx-auto grid items-center gap-12 ${
            trace
              ? "w-[min(72rem,100%)] lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:gap-16"
              : "w-[min(48rem,100%)]"
          }`}
        >
          <div className="flex max-w-2xl flex-col items-start lg:max-w-none">
            {/* The eyebrow is one line of 12px type now, not a chip, so the
                headline follows it the way it follows every other eyebrow on
                the site — closely. It used to need forty pixels of air to stop
                looking stuck to a box.

                The gap belongs to the line, not to the headline: from `lg` up
                the line is hidden (the race card owns the clock there) and a
                `mt-*` on the h1 would leave its margin behind as dead space at
                the top of the hero. */}
            <NextRaceLine
              race={race}
              hasTrace={Boolean(trace)}
              className="rise-in mb-6 sm:mb-5"
            />

            {/* 60px and no further. The headline used to be 72px across a
                centred full-width hero; in a 600px column "Beat the model."
                breaks onto two lines at 72 and the hero becomes four lines of
                display type. The composition carries the scale now. */}
            <h1 className="display rise-in rise-in-2 text-4xl leading-[1.05] font-extrabold tracking-tight sm:text-6xl sm:leading-[1.02]">
              Beat the model.
              <br />
              {/* F-2: the second line is cut out of the page rather than
                  filled. A gradient across a headline is the single most
                  recognisable tell in the whole audit — it dates from 2021 and
                  it is the first reflex of any model asked for a hero. A
                  stencil is what a pit board actually is. */}
              <span className="hero-outline">Every single Sunday.</span>
            </h1>

            <p className="rise-in rise-in-3 mt-7 max-w-xl text-base leading-relaxed text-ink-dim sm:mt-6 sm:text-lg">
              Predict the top 10 of every Grand Prix and go head-to-head with a
              machine-learning model — all season long. Bold calls score big.
              Safe ones don&apos;t.
            </p>

            {/* Two full-width buttons of equal weight is one button: the
                second halves the pull of the first instead of adding to it.
                From `sm` up they sit side by side and both earn their place;
                below it, the secondary is a link (§7.9) under the primary. */}
            <div className="rise-in rise-in-4 mt-12 flex w-full flex-col items-start gap-5 sm:mt-10 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
              <Link
                href="/game"
                className="pressable btn-race w-full px-8 py-4 text-center text-base font-semibold sm:w-auto sm:py-3.5"
              >
                Play F1 Duel
              </Link>
              <Link
                href="/model"
                className="pressable group inline-flex items-center gap-2 text-base font-semibold text-race sm:hidden"
              >
                <span className="group-hover:underline">Explore the model</span>
                <Arrow />
              </Link>
              <Link
                href="/model"
                className="pressable glass-chip hidden rounded-control px-8 py-3.5 text-center text-base font-semibold text-ink transition-colors hover:border-line-hi sm:inline-block"
              >
                Explore the model
              </Link>
            </div>
          </div>

          {/* Last on a phone, beside the headline from `lg` up.
              The mock put it directly under the title on mobile; that pushes
              both buttons below the fold to make room for an ornament, and the
              circuit is a signature, not a call to action. It stays where a
              signature goes.

              No trace between seasons, or at a venue that has never been
              raced — the hero simply carries no ornament, which is better
              than carrying somebody else's circuit. */}
          {trace && race && (
            <HeroFloat
              trace={trace}
              race={race}
              last={lastRace}
              className="rise-in rise-in-3 hidden lg:block"
            />
          )}
        </div>

        {/* The foot of the hero, and the one thing that says the page
            continues.

            **On a phone it is two words.** It used to carry the last Grand
            Prix's score — the strongest line the site owns — but on a 390px
            screen that line lands within a few pixels of the "Explore the
            model" link above it, and two pieces of red-adjacent type touching
            each other read as one broken block. The score keeps its place from
            `sm` up, where there is room between them.

            The offset carries `env(safe-area-inset-bottom)` because the last
            thing at the bottom of an iPhone is the home indicator, not the
            page: without it the arrow sits under the bar. */}
        <Link
          href="#chapters"
          className="rise-in rise-in-5 group absolute inset-x-0 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] mx-auto flex w-fit flex-col items-center gap-2 px-4 text-center sm:bottom-10 sm:gap-2.5"
        >
          <span className="font-mono text-[0.65rem] tracking-[0.18em] text-ink-mute uppercase transition-colors group-hover:text-ink-dim sm:text-ink-dim sm:group-hover:text-ink">
            <span className="sm:hidden">Scroll down</span>
            {/* From `lg` up the form card beside the headline carries these
                numbers, so the cue goes back to being an invitation. */}
            {trace && lastRace?.recent.length ? (
              <span className="hidden lg:inline">How the duel works</span>
            ) : null}
            <span
              className={`hidden sm:inline ${trace && lastRace?.recent.length ? "lg:hidden" : ""}`}
            >
              {/* The model's season, not its last Sunday. "2 of 10 exact"
                  was the truth about a race told in the one way that made a
                  fair race sound like a bad one; the cue now says what the
                  machine averages and what it has done at best, which is the
                  claim a challenger actually has to beat. The race itself is
                  the section this points at. */}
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
              ) : lastRace ? (
                <>Last time out it scored {formatPoints(lastRace.total)}</>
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
      <div id="chapters" className="home-sheet scroll-mt-16">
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
