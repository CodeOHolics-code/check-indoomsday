"use client";

import { useEffect, useRef, useState } from "react";
import { QrCodeCanvas } from "@/components/participant/qr-code-canvas";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LogoutButton } from "@/components/auth/logout-button";
import type { ParticipantDashboardData } from "@/lib/participant-data";
import { EVENT_NAME, EVENT_KICKER } from "@/lib/event";

const POLL_INTERVAL_MS = 6000;

function formatTime(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export function ParticipantDashboardLive({ initialData }: { initialData: ParticipantDashboardData }) {
  const [data, setData] = useState(initialData);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const isCheckedIn = data.participant.entryStatus === "checked_in";

  useEffect(() => {
    async function poll() {
      try {
        const res = await fetch("/api/participant/status", { cache: "no-store" });
        if (!res.ok) return;
        const json = await res.json();
        if (json.ok) setData(json.data as ParticipantDashboardData);
      } catch {
        // Keep the last confirmed state while the network recovers.
      }
    }
    timer.current = setInterval(poll, POLL_INTERVAL_MS);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, []);

  return (
    <div className="mx-auto w-full max-w-lg px-4 pb-16 pt-6 sm:pt-8">
      <div className="mb-6 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="mono text-[10px] tracking-[0.22em] text-gold">{EVENT_KICKER}</p>
          <p className="mt-1 truncate font-semibold">{data.participant.name}</p>
        </div>
        <LogoutButton />
      </div>

      <div className="space-y-4">
        <Card className="overflow-hidden border-gold/30 bg-gradient-to-br from-surface to-[#111d18]">
          <CardBody className="relative py-7 text-center">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-gold to-transparent" />
            <p className="mono text-[10px] tracking-[0.3em] text-gold">{EVENT_NAME} · ENTRY PASS</p>
            <div className="mx-auto mt-5 w-fit rounded-3xl bg-white p-4 shadow-[0_0_45px_rgba(67,242,124,0.16)]">
              {data.qrToken ? <QrCodeCanvas value={data.qrToken} /> : <div className="h-[240px] w-[240px] animate-pulse rounded-lg bg-gray-200" />}
            </div>
            <Badge tone={isCheckedIn ? "success" : "info"} className="mt-5">
              {isCheckedIn ? "✓ ENTRY CONFIRMED" : "READY FOR GATE SCAN"}
            </Badge>
            <p className="mt-4 text-xs text-muted">Keep brightness high. This pass stays live while your team checks in.</p>
          </CardBody>
        </Card>

        <div className="grid grid-cols-2 gap-3">
          <Card className="border-gold/20"><CardBody><p className="text-[10px] uppercase tracking-widest text-muted">Team present</p><p className="mt-2 text-3xl font-bold text-gold">{data.team?.checkedInCount ?? 0}<span className="text-base text-muted">/{data.team?.totalMembers ?? 0}</span></p></CardBody></Card>
          <Card className="border-gold/20"><CardBody><p className="text-[10px] uppercase tracking-widest text-muted">Venue</p><p className="mt-2 text-lg font-semibold leading-tight">{data.venue}</p></CardBody></Card>
        </div>

        <Card>
          <CardHeader><CardTitle>Team identity</CardTitle></CardHeader>
          <CardBody>
            {data.team ? (
              <div className="flex items-start justify-between gap-4">
                <div><p className="mono text-2xl font-bold text-gold">{data.team.code}</p><p className="mt-1 text-muted">{data.team.name || "Unnamed team"}</p></div>
                {data.team.isLeader && <Badge tone="info">Team lead</Badge>}
              </div>
            ) : <p className="text-sm text-muted">No team has been assigned yet. Your QR pass is still active.</p>}
          </CardBody>
        </Card>

        <Card>
          <CardHeader><CardTitle>Check-in status</CardTitle></CardHeader>
          <CardBody className="space-y-3">
            <div className="flex items-center justify-between"><span className="text-sm text-muted">Your status</span><Badge tone={isCheckedIn ? "success" : "warning"}>{isCheckedIn ? "Checked in" : "Awaiting scan"}</Badge></div>
            {isCheckedIn && <div className="flex items-center justify-between border-t border-border pt-3 text-sm"><span className="text-muted">Confirmed at</span><span className="mono">{formatTime(data.participant.checkedInAt)}</span></div>}
          </CardBody>
        </Card>

        {data.teammates.length > 0 && (
          <Card>
            <CardHeader><CardTitle>Team signal</CardTitle></CardHeader>
            <CardBody className="divide-y divide-border">
              {data.teammates.map((member) => (
                <div key={member.id} className="flex items-center justify-between gap-2 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0"><p className="truncate text-sm font-medium">{member.name}{member.isTeamLeader && <span className="ml-2 text-xs text-gold">LEAD</span>}</p>{member.checkedInAt && <p className="text-xs text-muted">{formatTime(member.checkedInAt)}</p>}</div>
                  <Badge tone={member.entryStatus === "checked_in" ? "success" : "neutral"}>{member.entryStatus === "checked_in" ? "Present" : "Pending"}</Badge>
                </div>
              ))}
            </CardBody>
          </Card>
        )}
      </div>
    </div>
  );
}
