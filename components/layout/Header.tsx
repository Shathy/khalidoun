// components/layout/Header.tsx
"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";

const NAV = [
  { href: "/",         label: "الرئيسية" },
  { href: "/martyrs",  label: "جدارية الشهداء" },
  { href: "/stats",    label: "أرقامٌ من نور" },
  { href: "/contribute", label: "ساهم بالتوثيق" },
];

export default function Header() {
  const path = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);

  return (
    <header className={`sticky top-0 z-40 transition-all duration-300
      ${scrolled ? "border-b border-gold-500/20 bg-night-950/85 backdrop-blur-xl" : ""}`}>
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="grid h-10 w-10 place-items-center rounded-xl
                           bg-gradient-to-br from-gold-500 to-gold-600 text-lg
                           text-night-950 shadow-[0_0_20px_-4px_rgba(201,162,39,.7)]">
            🕊️
          </span>
          <span className="font-display text-2xl text-gold-300">خالِدون</span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {NAV.map(n => (
            <li key={n.href}>
              <Link href={n.href}
                className={`rounded-full px-4 py-2 text-sm transition
                  ${path === n.href
                    ? "bg-gold-500/15 font-bold text-gold-300"
                    : "text-gold-200/65 hover:bg-gold-500/8 hover:text-gold-200"}`}>
                {n.label}
              </Link>
            </li>
          ))}
        </ul>

        <Link href="/martyrs"
          className="hidden rounded-full border border-gold-500/40 px-5 py-2 text-xs
                     font-semibold text-gold-300 hover:bg-gold-500/12 md:block">
          🔍 بحث
        </Link>

        <button onClick={() => setOpen(!open)} aria-label="القائمة"
          className="grid h-10 w-10 place-items-center rounded-xl border border-gold-500/25
                     text-gold-300 md:hidden">
          {open ? "✕" : "☰"}
        </button>
      </nav>

      {open && (
        <ul className="border-t border-gold-500/15 bg-night-950/95 px-5 py-3 backdrop-blur-xl md:hidden">
          {NAV.map(n => (
            <li key={n.href}>
              <Link href={n.href} onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-3 text-sm text-gold-200/80
                           hover:bg-gold-500/10">
                {n.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
