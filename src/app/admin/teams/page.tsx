import { getServiceClient } from "@/lib/db/server";
import { EVENT_VENUE } from "@/lib/event";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CreateTeamForm } from "@/components/admin/create-team-form";

export default async function TeamsPage() {
  const supabase = getServiceClient();
  const [{ data: teams }, { data: participants }] = await Promise.all([
    supabase.from("teams").select("id, team_code, team_name, venue").order("team_code"),
    supabase.from("participants").select("team_id, entry_status, status").eq("status", "active"),
  ]);
  const teamRows = (teams ?? []) as Array<{ id: string; team_code: string; team_name: string | null; venue: string | null }>;
  const membersByTeam = new Map<string, { entry_status: string }[]>();
  for (const participant of participants ?? []) {
    if (!participant.team_id) continue;
    const list = membersByTeam.get(participant.team_id) ?? [];
    list.push(participant);
    membersByTeam.set(participant.team_id, list);
  }

  return <div className="space-y-6">
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><p className="mono text-xs tracking-[0.24em] text-gold">REGISTRY // TEAMS</p><h1 className="mt-2 text-2xl font-bold">Team signals</h1><p className="mt-1 text-sm text-muted">Team name, live check-in count, and venue only. No seat allocation.</p></div><CreateTeamForm /></div>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{teamRows.map((team) => { const members = membersByTeam.get(team.id) ?? []; const present = members.filter((member) => member.entry_status === "checked_in").length; return <Card key={team.id} className="transition-transform hover:-translate-y-1"><CardHeader><div className="flex items-start justify-between gap-3"><div><p className="mono text-lg font-bold text-gold">{team.team_code}</p><CardTitle className="mt-1 normal-case tracking-normal">{team.team_name || "Unnamed team"}</CardTitle></div><Badge tone={members.length > 0 && present === members.length ? "success" : present > 0 ? "warning" : "neutral"}>{present}/{members.length} in</Badge></div></CardHeader><CardBody><div className="flex items-center justify-between text-sm"><span className="text-muted">Venue</span><span>{team.venue || EVENT_VENUE}</span></div><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-raised"><div className="h-full rounded-full bg-gradient-to-r from-gold-dim via-gold to-gold-bright transition-all" style={{ width: `${members.length ? (present / members.length) * 100 : 0}%` }} /></div></CardBody></Card>; })}</div>
    {teamRows.length === 0 && <Card><CardBody className="py-12 text-center text-sm text-muted">No teams registered yet.</CardBody></Card>}
  </div>;
}
