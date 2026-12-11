"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/cn";

type Role = "participant" | "admin" | "volunteer";

export function LoginForm() {
  const router = useRouter();
  const [role, setRole] = useState<Role>("participant");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, email, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Access denied. Try again.");
        setLoading(false);
        return;
      }
      router.push(data.redirectTo);
      router.refresh();
    } catch {
      setError("Network error. Check your connection and try again.");
      setLoading(false);
    }
  }

  const isVolunteer = role === "volunteer";
  const isParticipant = role === "participant";

  return (
    <form onSubmit={onSubmit} className="w-full max-w-md space-y-5">
      <div role="radiogroup" aria-label="Login as" className="grid grid-cols-3 gap-1.5 rounded-xl border border-border bg-surface p-1">
        {([
          { value: "participant", label: "Team" },
          { value: "admin", label: "Admin" },
          { value: "volunteer", label: "Volunteer" },
        ] as const).map((item) => (
          <button
            key={item.value}
            type="button"
            role="radio"
            aria-checked={role === item.value}
            onClick={() => { setRole(item.value); setError(null); }}
            className={cn(
              "h-10 rounded-lg text-xs font-medium transition-colors",
              role === item.value ? "bg-gold text-gold-text" : "text-muted hover:text-foreground"
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="email" className="text-sm text-muted">{isVolunteer ? "Gate passcode" : "Email address"}</label>
        <Input
          id="email"
          type={isVolunteer ? (showPassword ? "text" : "password") : "email"}
          autoComplete={isVolunteer ? "current-password" : "email"}
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={isVolunteer ? "Enter volunteer passcode" : "you@example.com"}
        />
      </div>

      {!isVolunteer && !isParticipant && (
        <div className="space-y-1.5">
          <label htmlFor="password" className="text-sm text-muted">Shared access password</label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pr-16"
            />
            <button type="button" onClick={() => setShowPassword((visible) => !visible)} className="absolute right-1 top-1/2 -translate-y-1/2 px-3 py-2.5 text-xs text-muted hover:text-gold">
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>
      )}

      {error && <p role="alert" className="rounded-lg border border-error/30 bg-error-bg px-3 py-2 text-sm text-error">{error}</p>}

      <Button type="submit" size="lg" className="w-full" disabled={loading}>
        {loading ? "Opening channel…" : isVolunteer ? "Enter gate console" : "Open my pass"}
      </Button>

      <p className="text-center text-xs text-muted">Registered teams open their QR pass with email only.</p>
    </form>
  );
}
