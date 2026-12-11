import "server-only";
import { getServiceClient } from "@/lib/db/server";

export interface AdminStats {
  totalParticipants: number;
  checkedIn: number;
  pending: number;
  checkinRate: number;
  totalTeams: number;
  teamsPresent: number;
  teamsComplete: number;
  teamsPartial: number;
}

export async function getAdminStats(): Promise<AdminStats> {
  const supabase = getServiceClient();
  const [{ count: totalParticipants }, { count: checkedIn }, { data: teams }, { data: members }] = await Promise.all([
    supabase.from("participants").select("id", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("participants").select("id", { count: "exact", head: true }).eq("status", "active").eq("entry_status", "checked_in"),
    supabase.from("teams").select("id"),
    supabase.from("participants").select("team_id, entry_status, status").eq("status", "active").not("team_id", "is", null),
  ]);

  const membersByTeam = new Map<string, { entry_status: string }[]>();
  for (const member of members ?? []) {
    if (!member.team_id) continue;
    const list = membersByTeam.get(member.team_id) ?? [];
    list.push(member);
    membersByTeam.set(member.team_id, list);
  }
  let teamsPresent = 0;
  let teamsComplete = 0;
  let teamsPartial = 0;
  for (const team of teams ?? []) {
    const list = membersByTeam.get(team.id) ?? [];
    const present = list.filter((member) => member.entry_status === "checked_in").length;
    if (present > 0) teamsPresent += 1;
    if (list.length > 0 && present === list.length) teamsComplete += 1;
    else if (present > 0) teamsPartial += 1;
  }
  const total = totalParticipants ?? 0;
  const checked = checkedIn ?? 0;
  return { totalParticipants: total, checkedIn: checked, pending: Math.max(0, total - checked), checkinRate: total ? Math.round((checked / total) * 1000) / 10 : 0, totalTeams: teams?.length ?? 0, teamsPresent, teamsComplete, teamsPartial };
}

export interface RecentActivity {
  id: string;
  occurredAt: string;
  participantName: string;
  teamCode: string | null;
  teamName: string | null;
}

type ActivityEventRow = { id: string; occurred_at: string; participant_id: string };
type ActivityParticipantRow = { id: string; name: string; team_id: string | null };
type ActivityTeamRow = { id: string; team_code: string; team_name: string | null };

export async function getRecentActivity(limit = 15): Promise<RecentActivity[]> {
  const supabase = getServiceClient();
  const { data: rawEvents } = await supabase.from("checkin_events").select("id, occurred_at, participant_id").in("event_type", ["checked_in", "manual_check_in"]).order("occurred_at", { ascending: false }).limit(limit);
  const events = (rawEvents ?? []) as ActivityEventRow[];
  if (!events?.length) return [];
  const participantIds = [...new Set(events.map((event) => event.participant_id))];
  const { data: rawParticipants } = await supabase.from("participants").select("id, name, team_id").in("id", participantIds);
  const participants = (rawParticipants ?? []) as ActivityParticipantRow[];
  const teamIds = [...new Set((participants ?? []).map((participant) => participant.team_id).filter(Boolean))] as string[];
  const { data: rawTeams } = teamIds.length ? await supabase.from("teams").select("id, team_code, team_name").in("id", teamIds) : { data: [] as ActivityTeamRow[] };
  const teams = (rawTeams ?? []) as ActivityTeamRow[];
  const participantsById = new Map((participants ?? []).map((participant) => [participant.id, participant]));
  const teamsById = new Map((teams ?? []).map((team) => [team.id, team]));
  return events.map((event) => {
    const participant = participantsById.get(event.participant_id);
    const team = participant?.team_id ? teamsById.get(participant.team_id) : undefined;
    return { id: event.id, occurredAt: event.occurred_at, participantName: participant?.name ?? "Unknown", teamCode: team?.team_code ?? null, teamName: team?.team_name ?? null };
  });
}
