import { dateParts, fmtDate } from "@/lib/dates";
import Link from "next/link";
import PageHead from "@/components/PageHead";
import { createClient, getUser } from "@/lib/supabase/server";
import { CURRENT_SEASON } from "@/lib/constants";
import type { Driver, SeasonPick } from "@/lib/types";
import { teamColor } from "@/lib/teams";
import SeasonPicksForm from "@/components/SeasonPicksForm";
import { shortName } from "@/lib/format";

export const metadata = { title: "Championship picks" };

export default async function PicksPage() {
  const supabase = await createClient();
  const user = await getUser();

  const [{ data: rosterRows }, pickRes] = await Promise.all([
    supabase
      .from("drivers")
      .select("*")
      .eq("season", CURRENT_SEASON)
      .eq("active", true)
      .order("team"),
    user
      ? supabase
          .from("season_picks")
          .select("*")
          .eq("user_id", user.id)
          .eq("season", CURRENT_SEASON)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const roster = (rosterRows as Driver[]) ?? [];
  const existing = pickRes.data as SeasonPick | null;
  const teams = [...new Set(roster.map((d) => d.team))].map((team) => ({
    team,
    color: teamColor(team, roster),
  }));

  return (
    <>
    <PageHead
      contained
      align="start"
      kicker={`Season ${CURRENT_SEASON}`}
      meta="One shot"
      title="Championship picks"
      lede="Call the Drivers' and Constructors' champions. Locked the moment you confirm — no take-backs. The bigger the outsider (and the earlier the call), the bigger the season-end bonus. Your profile wears your pick's colours all year."
    />
    <div className="sheet-bleed pt-10 sm:pt-12">
    <div className="max-w-2xl">

      {!user ? (
        <p className="glass-chip rounded-panel px-5 py-4 text-sm text-ink-mute">
          <Link href="/login" className="text-race underline">
            Sign in
          </Link>{" "}
          to make your picks.
        </p>
      ) : existing ? (
        <div className="glass-card p-8">
          <p className="text-sm text-ink-mute">Your picks are locked in:</p>
          <p className="mt-3 text-xl font-semibold">
            {shortName(existing.champion_driver)}{" "}
            <span className="text-ink-mute">·</span> {existing.champion_team}
          </p>
          <p className="mt-3 text-xs text-ink-mute">
            Locked {fmtDate(dateParts(existing.locked_at))} —
            settled after the final race.
          </p>
        </div>
      ) : (
        <SeasonPicksForm season={CURRENT_SEASON} roster={roster} teams={teams} />
      )}
    </div>
    </div>
    </>
  );
}
