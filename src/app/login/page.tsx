import { LoginForm } from "@/components/auth/login-form";
import { EVENT_KICKER, EVENT_NAME } from "@/lib/event";

export default function LoginPage() {
  return (
    <div className="min-h-screen grid lg:grid-cols-[1.15fr_0.85fr]">
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden border-r border-border p-12">
        <div className="absolute -right-32 top-16 h-80 w-80 rounded-full border border-gold/20 doomsday-pulse" />
        <div className="absolute right-24 top-40 h-32 w-32 rounded-full border border-gold/20" />
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-gold to-gold-bright text-xs font-black text-gold-text">D</div>
          <span className="font-semibold tracking-[0.2em]">{EVENT_NAME}</span>
        </div>
        <div>
          <p className="mono text-xs tracking-[0.35em] text-gold">{EVENT_KICKER}</p>
          <h1 className="doomsday-flicker mt-4 text-7xl font-black leading-[0.9] tracking-[-0.06em] bg-gradient-to-br from-gold-bright via-gold to-gold-dim bg-clip-text text-transparent">
            DOOM<br />SDAY
          </h1>
          <p className="mt-6 max-w-md text-lg text-muted">One signal. One scan. Your entry to the last safe zone.</p>
        </div>
        <p className="text-xs text-muted">Secure operations console for the Doomsday protraining event.</p>
      </div>

      <div className="flex flex-col items-center justify-center px-5 py-10 sm:p-8 lg:p-12">
        <div className="mb-10 flex items-center gap-2 lg:hidden">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-gold to-gold-bright text-xs font-black text-gold-text">D</div>
          <span className="font-semibold tracking-[0.2em]">{EVENT_NAME}</span>
        </div>
        <div className="mb-7 w-full max-w-md">
          <p className="mono text-xs tracking-[0.25em] text-gold">AUTH // 001</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight">Identify yourself.</h2>
          <p className="mt-2 text-sm text-muted">Your identity controls the next checkpoint.</p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
