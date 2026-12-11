"use client";

import { FormEvent, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function ManualLookup({
  onLookup,
  disabled,
}: {
  onLookup: (lookup: { email?: string; name?: string }) => void;
  disabled?: boolean;
}) {
  const [mode, setMode] = useState<"email" | "name">("email");
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!value.trim()) return;
    onLookup(mode === "email" ? { email: value.trim() } : { name: value.trim() });
    setValue("");
  }

  if (!open) {
    return (
      <Button variant="secondary" className="w-full" onClick={() => setOpen(true)}>
        Manual Lookup
      </Button>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row">
      <select
        value={mode}
        onChange={(e) => setMode(e.target.value as "email" | "name")}
        className="h-12 rounded-lg border border-border bg-surface px-3.5 text-sm"
        disabled={disabled}
        aria-label="Lookup type"
      >
        <option value="email">Email</option>
        <option value="name">Name</option>
      </select>
      <Input
        type={mode === "email" ? "email" : "text"}
        placeholder={mode === "email" ? "participant@email.com" : "Exact full name"}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        autoFocus
        disabled={disabled}
      />
      <Button type="submit" disabled={disabled}>
        Check In
      </Button>
    </form>
  );
}
