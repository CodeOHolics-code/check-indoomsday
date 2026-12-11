"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { LogoutButton } from "@/components/auth/logout-button";
import { EVENT_NAME } from "@/lib/event";

const NAV_ITEMS = [
  { href: "/admin", label: "Control room", icon: "◈" },
  { href: "/admin/scanner", label: "QR scanner", icon: "⌁" },
  { href: "/admin/participants", label: "Registrations", icon: "◎" },
  { href: "/admin/teams", label: "Teams", icon: "△" },
  { href: "/volunteer", label: "Volunteer gate", icon: "↗" },
];

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return <nav className="flex flex-col gap-1">{NAV_ITEMS.map((item) => { const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href); return <Link key={item.href} href={item.href} onClick={onNavigate} className={cn("flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors", active ? "bg-gold/10 text-gold" : "text-muted hover:bg-surface-raised hover:text-foreground")}><span className="mono w-4 text-center text-xs">{item.icon}</span>{item.label}</Link>; })}</nav>;
}

function Brand() { return <div className="flex items-center gap-2 px-1"><div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-gold to-gold-bright text-xs font-black text-gold-text">D</div><span className="text-sm font-semibold tracking-[0.16em]">{EVENT_NAME}</span></div>; }

export function SidebarNav() {
  const [open, setOpen] = useState(false);
  return <>
    <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-surface p-4 lg:flex"><Brand /><p className="mono mb-6 mt-2 px-1 text-[9px] tracking-[0.2em] text-muted">OPS // ENTRY CONTROL</p><NavLinks /><div className="mt-auto pt-4"><LogoutButton className="w-full" /></div></aside>
    <div className="sticky top-0 z-40 flex items-center justify-between border-b border-border bg-surface/95 px-4 py-3 backdrop-blur lg:hidden"><Brand /><button onClick={() => setOpen(true)} aria-label="Open navigation" className="flex h-11 w-11 items-center justify-center rounded-lg border border-border text-lg text-muted">☰</button></div>
    {open && <div className="fixed inset-0 z-50 flex lg:hidden"><div className="flex w-72 max-w-[85vw] flex-col overflow-y-auto border-r border-border bg-surface p-4"><div className="mb-6 flex items-center justify-between"><Brand /><button onClick={() => setOpen(false)} aria-label="Close navigation" className="px-3 text-muted">×</button></div><NavLinks onNavigate={() => setOpen(false)} /><div className="mt-auto pt-4"><LogoutButton className="w-full" /></div></div><div className="flex-1 bg-black/70" onClick={() => setOpen(false)} /></div>}
  </>;
}
