import { Badge } from "@/components/ui/badge";

export type ScanUiResult =
  | { kind: "checked_in"; name: string; teamCode: string | null; teamName: string | null; venue: string; time: string }
  | { kind: "already_checked_in"; name: string; teamCode: string | null; teamName: string | null; venue: string; time: string }
  | { kind: "invalid" }
  | { kind: "review_required"; participantId: string; name: string }
  | { kind: "network_error" };

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true });
}

export function ScanResultPanel({ result }: { result: ScanUiResult | null }) {
  if (!result) return <div className="rounded-xl border border-border bg-surface p-6 text-center text-sm text-muted">Scan a QR pass to begin.</div>;

  if (result.kind === "checked_in" || result.kind === "already_checked_in") {
    const fresh = result.kind === "checked_in";
    return (
      <div className={`rounded-xl border p-5 ${fresh ? "border-success/30 bg-success-bg" : "border-warning/30 bg-warning-bg"}`}>
        <Badge tone={fresh ? "success" : "warning"} className="mb-3">{fresh ? "✓ ENTRY VERIFIED" : "Already checked in"}</Badge>
        <p className="text-lg font-semibold">{result.name}</p>
        <p className="mt-1 text-sm text-muted">{result.teamCode ?? "No team"}{result.teamName ? ` · ${result.teamName}` : ""}</p>
        <p className="mt-1 text-xs text-muted">{result.venue}</p>
        <p className="mono mt-2 text-2xl font-bold">{formatTime(result.time)}</p>
      </div>
    );
  }

  if (result.kind === "review_required") return <div className="rounded-xl border border-warning/30 bg-warning-bg p-5"><Badge tone="warning" className="mb-3">Manual review required</Badge><p className="text-lg font-semibold">{result.name}</p><p className="mt-2 text-sm text-muted">Hold this pass at the operations desk.</p></div>;
  if (result.kind === "network_error") return <div className="rounded-xl border border-error/30 bg-error-bg p-5"><Badge tone="error" className="mb-2">Check-in not confirmed</Badge><p className="text-sm text-muted">Please scan again.</p></div>;
  return <div className="rounded-xl border border-error/30 bg-error-bg p-5"><Badge tone="error">Invalid pass</Badge></div>;
}
