import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { summarizeRsvps } from "@/modules/guests/summary";
import { loadListed } from "./tasks/load-listed";

/**
 * The RSVP counts, or null for a viewer who may not read them: only the Organizer and a joined holder
 * of the active Guests Role get figures from guest rows. Shared by the key tiles and On track.
 */
export const loadRsvp = cache(async function loadRsvp(
  event: { id: string; organizer_id: string },
  viewerId: string,
) {
  const { roles, memberRoleIds } = await loadListed(event, viewerId, true);
  const readsRsvps =
    event.organizer_id === viewerId ||
    roles.some((r) => r.key === "guests" && r.active && memberRoleIds.includes(r.id));
  if (!readsRsvps) return null;
  // Answers only: no names and no "other needs" are read.
  // shortcut: reads every guest in one query, up to the API's 1000-row limit; count on the server when lists outgrow that.
  const result = await (
    await createClient()
  )
    .from("guests")
    .select("rsvps(attending, plus_one)")
    .eq("event_id", event.id);
  if (result.error) throw new Error("Could not load guests");
  return summarizeRsvps(
    result.data.map(({ rsvps }) => ({
      attending: rsvps[0]?.attending ?? null,
      plusOne: rsvps[0]?.plus_one ?? false,
    })),
  );
});
