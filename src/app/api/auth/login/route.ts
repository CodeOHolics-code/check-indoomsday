import { NextRequest, NextResponse } from "next/server";
import { loginSchema } from "@/lib/validation/auth";
import { normalizeEmail, verifyAdminCredentials, verifyParticipantSharedPassword } from "@/lib/auth/credentials";
import { setSessionCookie } from "@/lib/auth/session";
import { getServiceClient } from "@/lib/db/server";
import { getServerEnv } from "@/lib/env";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { getClientIp } from "@/lib/http";

const GENERIC_ERROR = "Invalid credentials.";
const NOT_FOUND_ERROR = "Registration not found. Contact the event operations desk.";

export async function POST(req: NextRequest) {
  const rl = checkRateLimit(`login:${getClientIp(req)}`, 10, 60_000);
  if (!rl.allowed) return NextResponse.json({ ok: false, error: "Too many attempts. Please wait and try again." }, { status: 429 });

  const body = await req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });

  const { role, email, password } = parsed.data;
  const normalizedEmail = normalizeEmail(email);

  if (role === "admin") {
    if (!(await verifyAdminCredentials(normalizedEmail, password))) {
      return NextResponse.json({ ok: false, error: GENERIC_ERROR }, { status: 401 });
    }
    const env = getServerEnv();
    const supabase = getServiceClient();
    const { data: adminRow, error } = await supabase
      .from("admin_users")
      .upsert({ email: env.ADMIN_EMAIL, display_name: "Doomsday Admin" }, { onConflict: "email" })
      .select("id")
      .single();
    if (error || !adminRow) return NextResponse.json({ ok: false, error: "Server error. Please try again." }, { status: 500 });
    await setSessionCookie({ role: "admin", adminId: adminRow.id, email: env.ADMIN_EMAIL });
    return NextResponse.json({ ok: true, redirectTo: "/admin" });
  }

  if (role === "volunteer") {
    const validCodes = ["volunteer", "doomsday", "doomsdayvol", "gatekeeper"];
    if (!validCodes.includes(normalizedEmail)) return NextResponse.json({ ok: false, error: "Invalid volunteer passcode." }, { status: 401 });
    await setSessionCookie({ role: "volunteer", volunteerId: "volunteer-scanner", email: "volunteer@doomsday.local" });
    return NextResponse.json({ ok: true, redirectTo: "/volunteer" });
  }

  if (!(await verifyParticipantSharedPassword(password))) {
    return NextResponse.json({ ok: false, error: GENERIC_ERROR }, { status: 401 });
  }

  const supabase = getServiceClient();
  const { data: participant, error } = await supabase
    .from("participants")
    .select("id, email, status")
    .eq("email", normalizedEmail)
    .maybeSingle();

  if (error || !participant) return NextResponse.json({ ok: false, error: NOT_FOUND_ERROR }, { status: 404 });
  if (participant.status !== "active") {
    return NextResponse.json({ ok: false, error: "Your registration requires manual review. Contact the event operations desk." }, { status: 403 });
  }

  await setSessionCookie({ role: "participant", participantId: participant.id, email: participant.email });
  return NextResponse.json({ ok: true, redirectTo: "/participant" });
}
