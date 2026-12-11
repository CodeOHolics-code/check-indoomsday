import Link from "next/link";
import { getAdminStats, getRecentActivity } from "@/lib/admin-stats";
import { KpiCard } from "@/components/admin/kpi-card";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EVENT_KICKER, EVENT_NAME } from "@/lib/event";

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: true });
}

export default async function AdminDashboardPage() {
  const [stats, activity] = await Promise.all([getAdminStats(), getRecentActivity()]);
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="mono text-xs tracking-[0.24em] text-gold">{EVENT_KICKER}</p><h1 className="mt-2 text-3xl font-bold tracking-tight">{EVENT_NAME} control room</h1><p className="mt-1 text-sm text-muted">Live entry signal across the event.</p></div>
        <Link href="/admin/scanner"><Button size="lg" className="w-full sm:w-auto doomsday-pulse">Open scanner</Button></Link>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard label="Registered" value={stats.totalParticipants} />
        <KpiCard label="Checked in" value={stats.checkedIn} />
        <KpiCard label="Pending" value={stats.pending} />
        <KpiCard label="Entry rate" value={stats.checkinRate} suffix="%" />
        <KpiCard label="Teams" value={stats.totalTeams} />
        <KpiCard label="Teams present" value={stats.teamsPresent} />
        <KpiCard label="Complete teams" value={stats.teamsComplete} />
        <KpiCard label="Partial teams" value={stats.teamsPartial} />
      </div>

      <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <Card><CardHeader><CardTitle>Operator shortcuts</CardTitle></CardHeader><CardBody className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1"><Link href="/admin/scanner"><Button variant="secondary" className="w-full">Scan entry QR</Button></Link><Link href="/admin/participants"><Button variant="secondary" className="w-full">Manage registrations</Button></Link><Link href="/admin/teams"><Button variant="secondary" className="w-full">Manage teams</Button></Link></CardBody></Card>
        <Card><CardHeader><CardTitle>Latest confirmations</CardTitle></CardHeader><CardBody>{activity.length === 0 ? <p className="py-4 text-sm text-muted">No check-ins yet. The gate is quiet.</p> : <div className="divide-y divide-border">{activity.map((item) => <div key={item.id} className="flex items-center justify-between gap-3 py-3 text-sm"><div className="min-w-0"><p className="truncate font-medium">{item.participantName}</p><p className="truncate text-xs text-muted">{item.teamCode ?? "No team"}{item.teamName ? ` · ${item.teamName}` : ""}</p></div><span className="mono shrink-0 text-xs text-muted">{formatTime(item.occurredAt)}</span></div>)}</div>}</CardBody></Card>
      </div>
    </div>
  );
}
