import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { CURRENT_SEASON } from "@/lib/constants";
import { shortName } from "@/lib/format";
import { driverColor } from "@/lib/teams";
import {
  fieldSummary,
  modelForm,
  tally,
  type FieldSummary,
  type ModelForm,
} from "@/lib/duels";
import type {
  Driver,
  ModelEntry,
  Race,
  RaceResult,
  SlotScore,
} from "@/lib/types";

/**
 * The last scored Grand Prix, as the model played it — the one read the home
 * page's proof is built on. It lived inside `LastRaceProof` until the home page
 * was rebuilt into chapters (DESIGN §7.20) and three components came to want it:
 * the hero's cue, the duel slider and the bold-call ticket.
 */

/** A driver as a row of this section draws them: id for the photo, name, colour. */
export type RowDriver = { id: string; name: string; color: string };

export type LastRaceRow = {
  position: number;
  model: RowDriver | null;
  official: RowDriver | null;
  kind: SlotScore["kind"];
  points: number | null;
  /** Where the model's pick actually finished — null if unclassified. */
  actual: number | null;
};

/** One of the model's recent Sundays, for the hero's form card. */
export type RecentRace = {
  round: number;
  name: string;
  total: number;
  /** "Beaten by 3 of 7 players", or null with nobody playing. */
  field: FieldSummary | null;
};

export type LastRace = {
  race: Pick<Race, "round" | "name">;
  rows: LastRaceRow[];
  total: number;
  exact: number;
  /** Exact or one place off. */
  withinOne: number;
  /** Of the model's ten, how many finished anywhere in the top 10. */
  top10: number;
  /**
   * How the field did against it here — "beaten by 5 of 6" — and the model's
   * season so far. Both are what the hero's cue prints instead of a count of
   * exact hits, which on a normal Sunday is two and reads as a failure.
   */
  field: FieldSummary | null;
  form: ModelForm | null;
  /** The season roster, already in hand — see `official` below. */
  roster: Driver[];
  /**
   * The ten drivers who actually finished in the top 10, in order.
   *
   * The home page's live pick board fills itself in this order, so the board
   * a visitor watches being played is an order that really happened rather
   * than an invented one. Same request-cached call, no query of its own.
   */
  official: string[];
  /** The model's last scored Sundays, most recent first (up to four). */
  recent: RecentRace[];
};

/**
 * The last scored Grand Prix, as the model played it: its ten picks, what
 * actually happened, and what that was worth.
 *
 * Deduplicated per request, because the hero's scroll cue and the section
 * itself both want it — and both need to know whether it exists at all.
 * Null before the first race of a season is scored: there is no honest
 * version of this block without a result behind it.
 */
export const loadLastRace = cache(async (): Promise<LastRace | null> => {
  const supabase = await createClient();

  const { data: raceRow } = await supabase
    .from("races")
    .select("id, round, name")
    .eq("season", CURRENT_SEASON)
    .eq("status", "scored")
    .order("round", { ascending: false })
    .limit(1)
    .maybeSingle();

  const race = raceRow as Pick<Race, "id" | "round" | "name"> | null;
  if (!race) return null;

  const [entryRes, resultRes, rosterRes, seasonEntriesRes, seasonRacesRes, field] =
    await Promise.all([
      supabase
        .from("model_entries")
        .select("predicted_order, breakdown, total")
        .eq("race_id", race.id)
        .maybeSingle(),
      supabase
        .from("results")
        .select("classification")
        .eq("race_id", race.id)
        .maybeSingle(),
      supabase
        .from("drivers")
        .select("driver_id, code, full_name, team, team_color, active")
        .eq("season", CURRENT_SEASON),
      // The season's worth of totals — two dozen rows — for the form line.
      supabase.from("model_entries").select("race_id, total"),
      supabase.from("races").select("id, name, round").eq("season", CURRENT_SEASON),
      fieldSummary(supabase, CURRENT_SEASON),
    ]);

  const entry = entryRes.data as Pick<
    ModelEntry,
    "predicted_order" | "breakdown" | "total"
  > | null;
  const result = resultRes.data as Pick<RaceResult, "classification"> | null;
  if (!entry || !result) return null;

  const drivers = new Map(
    ((rosterRes.data as Driver[]) ?? []).map((d) => [d.driver_id, d]),
  );
  const cell = (driverId: string | undefined) =>
    driverId
      ? {
          id: driverId,
          name: shortName(driverId),
          color: driverColor(drivers.get(driverId)),
        }
      : null;

  const finishers = new Map(
    Object.entries(result.classification).map(([driverId, p]) => [p, driverId]),
  );

  const rows: LastRaceRow[] = Array.from({ length: 10 }, (_, i) => {
    const slot = entry.breakdown?.slots?.[i];
    return {
      position: i + 1,
      model: cell(slot?.driver ?? entry.predicted_order[i]),
      official: cell(finishers.get(i + 1)),
      kind: slot?.kind ?? "miss",
      points: slot?.points ?? null,
      actual: (() => {
        const id = slot?.driver ?? entry.predicted_order[i];
        const p = id ? result.classification[id] : undefined;
        return typeof p === "number" ? p : null;
      })(),
    };
  });

  const counts = tally(entry.breakdown?.slots);
  const seasonRaces = new Map(
    ((seasonRacesRes.data as Pick<Race, "id" | "name" | "round">[]) ?? []).map((r) => [r.id, r]),
  );

  return {
    race,
    rows,
    total: entry.total ?? 0,
    exact: counts.exact,
    withinOne: counts.withinOne,
    top10: counts.top10,
    field: field.get(race.id) ?? null,
    form: modelForm(
      (seasonEntriesRes.data as Pick<ModelEntry, "race_id" | "total">[]) ?? [],
      seasonRaces,
    ),
    roster: (rosterRes.data as Driver[]) ?? [],
    recent: ((seasonEntriesRes.data as Pick<ModelEntry, "race_id" | "total">[]) ?? [])
      .filter((e) => e.total !== null && seasonRaces.has(e.race_id))
      .map((e) => {
        const r = seasonRaces.get(e.race_id)!;
        return {
          round: r.round,
          name: r.name,
          total: Number(e.total),
          field: field.get(e.race_id) ?? null,
        };
      })
      .filter((r) => r.round <= race.round)
      .sort((a, b) => b.round - a.round)
      .slice(0, 4),
    official: Array.from({ length: 10 }, (_, i) => finishers.get(i + 1) ?? "")
      .filter(Boolean),
  };
});
