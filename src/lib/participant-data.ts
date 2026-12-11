import "server-only";
import { getServiceClient } from "@/lib/db/server";
import { deriveQrToken } from "@/lib/qr/token";
import { EVENT_VENUE } from "@/lib/event";

export interface TeammateView {
  id: string;
  name: string;
  isTeamLeader: boolean;
  entryStatus: "pending" | "checked_in";
  checkedInAt: string | null;
}

export interface ParticipantDashboardData {
  participant: {
    id: string;
    name: string;
    email: string;
    entryStatus: "pending" | "checked_in";
    checkedInAt: string | null;
  };
  qrToken: string | null;
  venue: string;
  team: {
    id: string;
    code: string;
    name: string | null;
    isLeader: boolean;
    checkedInCount: number;
    totalMembers: number;
  } | null;
  teammates: TeammateView[];
}

export async function getParticipantDashboardData(participantId: string): Promise<ParticipantDashboardData | null> {
  const supabase = getServiceClient();
  const { data: participant, error } = await supabase
    .from("participants")
    .select("id, name, email, entry_status, checked_in_at, team_id, is_team_leader, qr_version, status")
    .eq("id", participantId)
    .maybeSingle();

  if (error || !participant) return null;

  const base: ParticipantDashboardData = {
    participant: {
      id: participant.id,
      name: participant.name,
      email: participant.email,
      entryStatus: participant.entry_status,
      checkedInAt: participant.checked_in_at,
    },
    qrToken: participant.status === "active" ? deriveQrToken(participant.id, participant.qr_version) : null,
    venue: EVENT_VENUE,
    team: null,
    teammates: [],
  };

  if (!participant.team_id) return base;

  const { data: team } = await supabase
    .from("teams")
    .select("id, team_code, team_name, venue")
    .eq("id", participant.team_id)
    .maybeSingle();
  if (!team) return base;

  const { data: teammates } = await supabase
    .from("participants")
    .select("id, name, is_team_leader, entry_status, checked_in_at, status")
    .eq("team_id", team.id)
    .eq("status", "active")
    .order("name", { ascending: true });

  const activeMembers = (teammates ?? []) as Array<{
    id: string;
    name: string;
    is_team_leader: boolean;
    entry_status: "pending" | "checked_in";
    checked_in_at: string | null;
  }>;
  base.venue = team.venue?.trim() || EVENT_VENUE;
  base.team = {
    id: team.id,
    code: team.team_code,
    name: team.team_name,
    isLeader: participant.is_team_leader,
    checkedInCount: activeMembers.filter((member) => member.entry_status === "checked_in").length,
    totalMembers: activeMembers.length,
  };
  base.teammates = activeMembers.map((member) => ({
    id: member.id,
    name: member.name,
    isTeamLeader: member.is_team_leader,
    entryStatus: member.entry_status,
    checkedInAt: member.checked_in_at,
  }));

  return base;
}
