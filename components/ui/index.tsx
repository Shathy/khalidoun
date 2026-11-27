// components/ui/index.tsx
"use client";
import Link from "next/link";

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-night-850 ${className}`} />;
}

export function GridSkeleton({ n = 12 }: { n?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
      {Array.from({ length: n }).map((_, i) =>
        <Skeleton key={i} className="aspect-[3/4]" />)}
    </div>
  );
}

export function EmptyState({
  icon = "🕊️", title, hint, action,
}: { icon?: string; title: string; hint?: string; action?: { href: string; label: string } }) {
  return (
    <div className="glass p-14 text-center">
      <p className="text-4xl opacity-60">{icon}</p>
      <p className="mt-4 font-display text-xl text-gold-300">{title}</p>
      {hint && <p className="mx-auto mt-2 max-w-md text-sm leading-loose text-gold-200/45">{hint}</p>}
      {action && (
        <Link href={action.href}
          className="mt-6 inline-block rounded-full border border-gold-500/40 px-7 py-2.5
                     text-sm text-gold-300 hover:bg-gold-500/12">
          {action.label}
        </Link>
      )}
    </div>
  );
}

export function Button({
  children, variant = "solid", className = "", ...p
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "solid" | "ghost" | "soft" }) {
  const v = {
    solid: "bg-gradient-to-l from-gold-600 to-gold-400 text-night-950 font-bold hover:brightness-110",
    ghost: "border border-gold-500/40 text-gold-300 hover:bg-gold-500/12",
    soft:  "border border-emerald-500/40 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20",
  }[variant];
  return (
    <button {...p}
      className={`rounded-full px-7 py-3 text-sm transition disabled:opacity-50 ${v} ${className}`}>
      {children}
    </button>
  );
}

export function Field({
  label, hint, children,
}: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-2 block text-xs text-gold-200/60">{label}</label>
      {children}
      {hint && <p className="mt-1.5 text-[10px] text-gold-200/35">{hint}</p>}
    </div>
  );
}

export const inputCls =
  "w-full rounded-xl border border-gold-500/20 bg-night-900/60 px-4 py-3 text-sm outline-none transition focus:border-gold-500/60";
