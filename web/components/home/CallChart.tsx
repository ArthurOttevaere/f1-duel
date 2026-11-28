import type { CSSProperties } from "react";
import { DriverAvatar } from "@/components/DriverChip";
import { formatPoints } from "@/lib/format";
import type { LastRaceRow, RowDriver } from "@/lib/lastRace";

/**
 * How a call turned out. The line's colour and the glyph beside the points
 * say the same thing, so neither is colour alone (§1.2).
 */
const OUTCOME = {
  exact: { glyph: "✓", label: "exact position", stroke: "rgb(52 211 153)", tone: "text-emerald-400" },
  near: { glyph: "~", label: "one off", stroke: "rgb(252 211 77)", tone: "text-amber-300" },
  in_top10: { glyph: "•", label: "in the top 10", stroke: "rgb(167 173 186 / 0.55)", tone: "text-ink-dim" },
  miss: { glyph: "·", label: "outside the top 10", stroke: "rgb(108 114 128 / 0.6)", tone: "text-ink-mute" },
} as const;

/** Ten positions and the bucket for everything outside them. */
const SLOTS = 11;
/** viewBox units per row. */
const U = 10;

/**
 * The last race, as call → finish (DESIGN §7.20).
 *
 * Left, the ten the model filed before the race, with what each one scored.
 * Right, the ten who actually finished, and a last row for "outside the top
 * 10". A line runs from every call to where that driver really finished, so
 * the picture answers the one question the section asks without anybody
 * having to do anything: **a flat line is an exact call**, a short slope is a
 * near miss, a long one is a driver who was somewhere else entirely.
 *
 * It replaced a before/after slider that showed the same two lists one at a
 * time behind a handle — the user's verdict was that the handle's purpose was
 * not obvious, and a comparison you have to operate is a comparison half the
 * readers never make.
 *
 * Server-rendered. On arrival the drawing is wiped in from the calls'
 * side and each line fades up in order (CSS, keyed off the enclosing
 * `Reveal`). Not a dash-offset draw: the SVG is stretched to its box
 * (`preserveAspectRatio="none"`) with non-scaling strokes, and WebKit
 * computes the dashes of that combination wrong — the lines came out with
 * their middles missing. The drawing is `aria-hidden`; the same rows are a
 * visually hidden table.
 */
export default function CallChart({
  rows,
  raceName,
}: {
  rows: LastRaceRow[];
  raceName: string;
}) {
  const picked = new Set(rows.map((r) => r.model?.id).filter(Boolean));

  return (
    <div className="stage stage--flush stage--top-right">
      <div aria-hidden className="checker-rule absolute inset-x-0 top-0" />
      <AccessibleTable rows={rows} raceName={raceName} />

      <div aria-hidden className="px-3 pb-5 sm:px-6 sm:pb-6">
        {/* Column heads */}
        <div className="grid grid-cols-[minmax(0,1fr)_3.25rem_minmax(0,0.8fr)] gap-x-2 pb-3 font-mono text-[0.6rem] tracking-[0.16em] text-ink-mute uppercase sm:grid-cols-[minmax(0,1fr)_minmax(6rem,16rem)_minmax(0,0.8fr)] sm:gap-x-4 sm:text-[0.65rem]">
          <span className="flex justify-between">
            <span className="text-race">Its call</span>
            <span>Pts</span>
          </span>
          <span />
          <span className="text-right">
            <span className="sm:hidden">Finished</span>
            <span className="hidden sm:inline">Where they finished</span>
          </span>
        </div>

        <div className="call-chart relative grid grid-cols-[minmax(0,1fr)_3.25rem_minmax(0,0.8fr)] gap-x-2 sm:grid-cols-[minmax(0,1fr)_minmax(6rem,16rem)_minmax(0,0.8fr)] sm:gap-x-4">
          {/* The calls */}
          <ol>
            {rows.map((r, i) => {
              const o = OUTCOME[r.kind];
              return (
                <li
                  key={r.position}
                  className={`call-row flex h-10 items-center gap-2 border-b border-line/50 sm:h-12 sm:gap-3 ${
                    r.kind === "exact" ? "bg-emerald-400/[0.07]" : ""
                  }`}
                  style={{ "--i": i } as CSSProperties}
                >
                  <span className="w-5 shrink-0 pl-1 font-mono text-xs text-ink-mute sm:w-7 sm:text-sm">
                    {r.position}
                  </span>
                  <Who driver={r.model} />
                  <span className="ml-auto flex shrink-0 items-center gap-1.5 pr-1 font-mono text-xs tabular-nums sm:text-sm">
                    <span className={o.tone}>{o.glyph}</span>
                    <span className={r.points ? "text-ink" : "text-ink-mute"}>
                      {r.points ? `+${formatPoints(r.points)}` : "0"}
                    </span>
                  </span>
                </li>
              );
            })}
          </ol>

          {/* The lines */}
          <svg
            viewBox={`0 0 100 ${SLOTS * U}`}
            preserveAspectRatio="none"
            className="call-lines h-[calc(11*2.5rem)] w-full overflow-visible sm:h-[calc(11*3rem)]"
          >
            {rows.map((r, i) => {
              const y1 = i * U + U / 2;
              const to = r.actual && r.actual <= 10 ? r.actual - 1 : SLOTS - 1;
              const y2 = to * U + U / 2;
              const o = OUTCOME[r.kind];
              return (
                <path
                  key={r.position}
                  className="call-line"
                  d={`M0 ${y1} C 50 ${y1}, 50 ${y2}, 100 ${y2}`}
                  fill="none"
                  stroke={o.stroke}
                  strokeWidth={r.kind === "exact" ? 2.5 : 1.5}
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                  style={{ "--i": i } as CSSProperties}
                />
              );
            })}
          </svg>

          {/* The result, and the bucket */}
          <ol>
            {Array.from({ length: SLOTS }, (_, i) => {
              const d = i < 10 ? (rows[i]?.official ?? null) : null;
              const bucket = i === SLOTS - 1;
              return (
                <li
                  key={i}
                  className={`flex h-10 flex-row-reverse items-center gap-2 border-b border-line/50 text-right last:border-b-0 sm:h-12 sm:gap-3 ${
                    rows[i]?.kind === "exact" ? "bg-emerald-400/[0.07]" : ""
                  }`}
                >
                  {bucket ? (
                    <span className="pr-1 font-mono text-[0.6rem] tracking-[0.12em] text-ink-mute uppercase sm:text-[0.65rem]">
                      Outside the top 10
                    </span>
                  ) : (
                    <>
                      <span className="w-5 shrink-0 pr-1 font-mono text-xs text-ink-mute sm:w-7 sm:text-sm">
                        {i + 1}
                      </span>
                      <Who
                        driver={d}
                        dim={!d || !picked.has(d.id)}
                      />
                    </>
                  )}
                </li>
              );
            })}
          </ol>
        </div>

        <p className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[0.6rem] tracking-[0.12em] text-ink-mute uppercase sm:text-[0.65rem]">
          {(["exact", "near", "in_top10", "miss"] as const).map((k) => (
            <span key={k} className="flex items-center gap-2">
              <span className="h-0.5 w-5" style={{ background: OUTCOME[k].stroke }} />
              {k === "exact" ? "Exact" : k === "near" ? "One off" : k === "in_top10" ? "In the top 10" : "Out"}
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}

function Who({ driver, dim = false }: { driver: RowDriver | null; dim?: boolean }) {
  if (!driver) return <span className="text-ink-mute">—</span>;
  return (
    <>
      <span className="h-5 w-0.5 shrink-0" style={{ background: driver.color }} />
      <span className="hidden sm:block">
        <DriverAvatar
          driver={{
            driver_id: driver.id,
            code: driver.name.slice(0, 3).toUpperCase(),
            team_color: driver.color,
          }}
          size={26}
        />
      </span>
      <span
        className={`truncate text-xs font-medium sm:text-[0.95rem] ${
          dim ? "text-ink-mute" : "text-ink"
        }`}
      >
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
        The model&apos;s top 10 at the {raceName}, and where each driver finished
      </caption>
      <thead>
        <tr>
          <th scope="col">Called</th>
          <th scope="col">Driver</th>
          <th scope="col">Finished</th>
          <th scope="col">Outcome</th>
          <th scope="col">Points</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.position}>
            <td>P{r.position}</td>
            <td>{r.model?.name ?? "—"}</td>
            <td>{r.actual ? `P${r.actual}` : "not classified"}</td>
            <td>{OUTCOME[r.kind].label}</td>
            <td>{r.points ?? 0}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
