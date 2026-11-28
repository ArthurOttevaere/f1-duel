import { LIVE_MODEL_URL } from "@/lib/constants";
import { formatRaceDate } from "@/lib/format";
import { latestMatrix, GRID_POSITIONS } from "@/lib/latestMatrix";
import ProbabilityGrid from "@/components/ProbabilityGrid";
import ModelPipeline from "@/components/ModelPipeline";
import CalibrationRecord from "@/components/CalibrationRecord";
import PageHead, { SectionHead } from "@/components/PageHead";
import Reveal from "@/components/home/Reveal";
import FinishCard from "@/components/home/FinishCard";
import { circuitTrace } from "@/lib/circuits";
import { nextRace } from "@/lib/nextRace";

export const metadata = {
  title: "The model",
  description:
    "How the F1 Duel opponent works: an XGBoost + LightGBM ensemble on eight seasons of Formula 1, calibrated into a fair, beatable duel entry.",
};

export const revalidate = 300;

const FEATURE_GROUPS = [
  { label: "Pace & form", items: "recent finishing pace, qualifying gap, rolling results, teammate delta" },
  { label: "Car & team", items: "constructor strength, upgrades window, season trajectory" },
  { label: "Reliability", items: "DNF history, mechanical-failure rate, finish ratio" },
  { label: "Circuit", items: "track type, past results here, overtaking difficulty" },
  { label: "Conditions", items: "live weather, rain probability, temperature" },
  { label: "Grid", items: "starting position, front-row / points-row odds" },
];

export default async function ModelPage() {
  const [matrix, race] = await Promise.all([latestMatrix(), nextRace()]);
  const trace = circuitTrace(race?.circuit);

  return (
    <main className="flex-1">
      {/* The page head (DESIGN §7.21) — centred: this page explains. */}
      <PageHead
        kicker="The opponent"
        meta="8 seasons · 10,000 runs a race"
        title="The machine you're racing"
        lede="Every Grand Prix you go head-to-head with a machine-learning model trained on eight seasons of Formula 1. It isn't a gimmick — it's a real forecasting pipeline, calibrated so the duel is winnable by good play, not luck."
      >
        {matrix && (
          <a
            href="#matrix"
            className="pressable btn-race cta-split group"
          >
            <span className="px-7 py-3.5 text-sm font-semibold">See its last race</span>
            <span aria-hidden className="cta-split-cell">
              <svg viewBox="0 0 16 16" className="size-4 transition-transform group-hover:translate-y-0.5">
                <path d="M8 3v9m0 0 4-4m-4 4-4-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </a>
        )}
        {LIVE_MODEL_URL && (
          <a
            href={LIVE_MODEL_URL}
            target="_blank"
            rel="noreferrer"
            className="pressable glass-chip rounded-control px-6 py-3.5 text-sm font-semibold text-ink transition-colors hover:border-line-hi"
          >
            Open the live platform ↗
          </a>
        )}
      </PageHead>

      {/* Everything else on the sheet, sections arriving as they are reached
          (§8.3 — the pages that explain reveal; the pages you work in do not). */}
      <div className="sheet">
        <div className="mx-auto flex w-[min(64rem,calc(100%-2rem))] flex-col gap-28 pt-20 pb-16 sm:gap-32 sm:pt-24">
        {/* ── The matrix ──────────────────────────────────────────────────
            The page used to describe a 10,000-run simulation and show none of
            it. This is that simulation's actual output, for the last race the
            model played. */}
        {matrix && (
          <Reveal as="section" id="matrix" className="scroll-mt-24">
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
              <SectionHead
                kicker="The matrix"
                title={<>What it thought of the {matrix.race.name}</>}
                lede="Ten thousand simulated races, reduced to one number per driver per position: how often they finished there. The model plays the top 10 that maximises its own expected score from it, and your rarity multiplier is read straight out of it."
              />
              <p className="font-mono text-xs whitespace-nowrap text-ink-mute">
                Round {matrix.race.round} ·{" "}
                {matrix.entry.pre_quali ? "pre-quali" : "post-quali"} ·{" "}
                {formatRaceDate(matrix.race.race_at)}
              </p>
            </div>

            {/* The grid draws its own panel — a stage around it would be a
                card in a card. */}
            <div className="mt-10">
              <ProbabilityGrid
                drivers={matrix.drivers}
                positions={GRID_POSITIONS}
                modelOrder={matrix.entry.predicted_order}
              />
            </div>
          </Reveal>
        )}

        {/* ── Pipeline (M-1) ── */}
        <Reveal as="section">
          <SectionHead
            kicker="The pipeline"
            title="How it predicts"
            lede="Eight seasons in, one top 10 out. Everything in between is narrowing."
          />
          {/* Four glass cards in a 2×2 grid became the drawing itself — see
              ModelPipeline. The counts are the picture. */}
          <ModelPipeline className="mt-12" />
        </Reveal>

        {/* ── Features (M-2) ── */}
        <Reveal as="section">
          <SectionHead
            kicker="The inputs"
            title="39 features, six angles"
            lede="The model doesn't just look at the grid. Each driver's weekend is described from six directions."
          />
          {/* Six equal cards was the third grid of equal cards on the site,
              and the content is tabular: a category and the things in it. A
              card carries hierarchy; there is none here to carry. What is
              left is the house rule at its plainest — space and type, never a
              band (§1.4): a small display title, its enumeration under it,
              two wide columns and a lot of air. No card, no rule, no fill. */}
          <div className="mt-10 grid gap-x-12 gap-y-10 sm:grid-cols-2 sm:gap-y-12 lg:gap-x-20">
            {FEATURE_GROUPS.map((g) => (
              <div key={g.label}>
                {/* The compound ring — a red annulus is how a timing screen
                    says "soft", and it is the one mark this site can draw
                    without owning an icon set: a circle, a border, nothing
                    else. It hangs in the margin so the six titles read as
                    items under the section head rather than as six more
                    headings competing with it (§9). */}
                <h3 className="display flex items-center gap-2.5 text-base font-extrabold tracking-tight">
                  <span
                    aria-hidden
                    className="size-3.5 shrink-0 rounded-full border-[3px] border-race"
                  />
                  {g.label}
                </h3>
                <p className="mt-2 pl-6 text-sm leading-relaxed text-ink-dim">
                  {g.items}
                </p>
              </div>
            ))}
          </div>
        </Reveal>

        {/* ── Calibration / fairness (M-3, M-4) ── */}
        <Reveal as="section">
          {/* M-3: the section used to be a glass-card wrapped around a
              two-column grid — a surface stacked on a surface, carrying no
              hierarchy of its own. Space and type, like everywhere else. */}
          <SectionHead
            kicker="Calibration"
            title={
              <>
                Why it&apos;s a <span className="text-race">fair</span> fight
              </>
            }
          />
          <div className="mt-8 grid gap-8 sm:grid-cols-2 sm:gap-12">
            <div>
              <h3 className="text-sm font-semibold">
                It doesn&apos;t just copy the grid
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-dim">
                In Formula 1, grid position is a very strong predictor of the
                finish. A raw model that always plays its most-likely order is
                easy to tie by copying the grid. So the model&apos;s entry is
                <strong className="text-ink"> calibrated</strong>: its
                simulated probabilities are blended with a historical
                <em> P(finish | grid)</em> prior, and it plays the order that
                maximises its own expected points.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold">Boldness is your edge</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-dim">
                Because the model plays its most likely order, it almost never
                earns the rarity multiplier. You beat it by finding the
                correct <strong className="text-ink">deviation</strong>{" "}
                from the favourites — the upset it didn&apos;t dare to call. That
                asymmetry, not raw accuracy, is the whole game.
              </p>
            </div>
          </div>

          {/* M-4: the one sentence that proved all of the above used to be
              12px of mute text under the card. It is the chart now. */}
          <div className="stage stage--bottom-left mt-12">
            <CalibrationRecord />
          </div>
        </Reveal>

        {/* ── The finish ── the same card that ends the home page. */}
        <Reveal>
          <FinishCard race={race} trace={trace} />
        </Reveal>
        </div>
      </div>
    </main>
  );
}
