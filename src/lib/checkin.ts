import "server-only";
import { getServiceClient } from "@/lib/db/server";
import { EVENT_VENUE } from "@/lib/event";

export type CheckinResult =
  | { result: "checked_in" | "already_checked_in"; participant: { id: string; name: string; email: string; teamCode: string | null; teamName: string | null; venue: string; checkedInAt: string } }
  | { result: "invalid_pass" }
  | { result: "review_required"; participant: { id: string; name: string; email: string } };

async function loadTeamDetails(teamId: string | null) {
  if (!teamId) return { teamCode: null, teamName: null, venue: EVENT_VENUE };
  const supabase = getServiceClient();
  const { data: team } = await supabase.from("teams").select("team_code, team_name, venue").eq("id", teamId).maybeSingle();
  return {
    teamCode: team?.team_code ?? null,
    teamName: team?.team_name ?? null,
    venue: team?.venue?.trim() || EVENT_VENUE,
  };
}

export async function attemptCheckin(participantId: string, adminId: string | null, source: "scanner" | "manual"): Promise<CheckinResult> {
  const supabase = getServiceClient();
  const { data: existing } = await supabase.from("participants").select("id, name, email, status, team_id, entry_status, checked_in_at").eq("id", participantId).maybeSingle();
  if (!existing) return { result: "invalid_pass" };
  if (existing.status !== "active") return { result: "review_required", participant: { id: existing.id, name: existing.name, email: existing.email } };

  const now = new Date().toISOString();
  const { data: updated } = await supabase.from("participants")
    .update({ entry_status: "checked_in", checked_in_at: now, checked_in_by: adminId, updated_at: now })
    .eq("id", participantId)
    .eq("entry_status", "pending")
    .select("id, name, email, team_id, checked_in_at")
    .maybeSingle();

  if (updated) {
    const details = await loadTeamDetails(updated.team_id);
    await supabase.from("checkin_events").insert({ participant_id: updated.id, event_type: source === "manual" ? "manual_check_in" : "checked_in", admin_id: adminId, source, metadata: {} });
    await supabase.from("audit_logs").insert({ actor_type: adminId ? "admin" : "system", actor_id: adminId, action: "checked_in", entity_type: "participant", entity_id: updated.id, before_data: { entry_status: "pending" }, after_data: { entry_status: "checked_in", checked_in_at: updated.checked_in_at } });
    return { result: "checked_in", participant: { id: updated.id, name: updated.name, email: updated.email, ...details, checkedInAt: updated.checked_in_at as string } };
  }

  const { data: current } = await supabase.from("participants").select("id, name, email, team_id, checked_in_at").eq("id", participantId).single();
  const authoritative = current ?? existing;
  const details = await loadTeamDetails(authoritative.team_id);
  await supabase.from("checkin_events").insert({ participant_id: authoritative.id, event_type: "duplicate_scan", admin_id: adminId, source, metadata: {} });
  return { result: "already_checked_in", participant: { id: authoritative.id, name: authoritative.name, email: authoritative.email, ...details, checkedInAt: authoritative.checked_in_at as string } };
}
