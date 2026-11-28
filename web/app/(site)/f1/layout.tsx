import SectionTabs from "@/components/f1/SectionTabs";
import { CURRENT_SEASON } from "@/lib/constants";
import { PageCaption } from "@/components/PageHead";

/**
 * The real season: calendar, results, the championship.
 *
 * A section of its own rather than a corner of `/game`, and deliberately
 * outside the game's layout: no onboarding gate, no session needed, and
 * nothing on it reads a score. Every number under `/f1` is the sport's own —
 * Jolpica and OpenF1, through `lib/f1/` — so it can never be mistaken for the
 * game's board, which is the point of keeping it apart.
 *
 * The red eyebrow opens every page of the section (DESIGN §4.4); the views
 * carry their own h1 under it.
 */
export default function F1Layout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <main className="mx-auto w-[min(64rem,calc(100%-2rem))] flex-1 pb-8">
      {/* The section's head (DESIGN §7.21): the timing caption and the tabs
          on the page's sky, then every page of the section on the sheet. The
          page titles live on the sheet — the section is the head here, the
          page is a chapter of it. */}
      <div className="relative pt-28 pb-10 sm:pb-12">
        <div aria-hidden className="page-sky" />
        <div className="rise-in relative flex flex-col items-start gap-x-8 gap-y-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="w-full min-w-0 sm:w-auto sm:flex-1">
            <PageCaption
              kicker="Formula 1"
              meta={`${CURRENT_SEASON} · the real season`}
              align="start"
            />
            <p className="mt-2 text-xs text-ink-mute">
              For reference. Nothing here scores in F1 Duel.
            </p>
          </div>
          <SectionTabs />
        </div>
      </div>
      <div className="sheet-bleed pt-2 pb-4">{children}</div>
    </main>
  );
}
