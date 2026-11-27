// components/admin/AdminShell.tsx
"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "@/lib/supabase/client";

type Badges = { testimonials: number; contributions: number; martyrs: number };

const NAV = [
  { href: "/admin",               label: "لوحة القيادة",     icon: "📊", key: null },
  { href: "/admin/martyrs",       label: "الشهداء",          icon: "🕊️", key: "martyrs" },
  { href: "/admin/martyrs/new",   label: "إضافة شهيد",       icon: "➕", key: null },
  { href: "/admin/testimonials",  label: "مراجعة الشهادات",  icon: "💬", key: "testimonials" },
  { href: "/admin/contributions", label: "مساهمات الجمهور",  icon: "📥", key: "contributions" },
  { href: "/admin/geo",           label: "التقسيم الجغرافي", icon: "🗺️", key: null },
  { href: "/admin/lookups",       label: "المراجع والمسميات", icon: "🏷️", key: null },
] as const;

export default function AdminShell({
  staff, badges, children,
}: {
  staff: { name: string; role: string };
  badges: Badges;
  children: React.ReactNode;
}) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/admin" ? path === "/admin" : path.startsWith(href);

  async function logout() {
    await signOut();
    router.push("/login");
    router.refresh();
  }

  const Nav = () => (
    <nav className="space-y-1">
      {NAV.map((n) => {
        const active = isActive(n.href);
        const count = n.key ? badges[n.key as keyof Badges] : 0;

        return (
          <Link
            key={n.href}
            href={n.href}
            onClick={() => setOpen(false)}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition
              ${active
                ? "bg-gold-500/15 font-semibold text-gold-300"
                : "text-gold-200/65 hover:bg-gold-500/8 hover:text-gold-200"}`}
          >
            <span className="text-base">{n.icon}</span>
            <span className="flex-1">{n.label}</span>
            {count > 0 && (
              <span className="rounded-full bg-flame-500/25 px-2 py-0.5 text-[10px]
                               font-bold text-flame-300 tabular-nums">
                {count.toLocaleString("ar-EG")}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-dvh" dir="rtl">
      {/* ═══ الشريط الجانبي — سطح المكتب ═══ */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-l
                        border-gold-500/15 bg-night-900/60 p-5 backdrop-blur-xl md:flex">
        <Link href="/" className="mb-8 flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-lg
                           bg-gradient-to-br from-gold-500 to-gold-600 text-night-950">
            🕊️
          </span>
          <span className="font-display text-xl text-gold-300">خالِدون</span>
        </Link>

        <Nav />

        <div className="mt-6 rounded-xl border border-gold-500/15 p-3 text-[11px]
                        leading-relaxed text-gold-200/40">
          كل ما تكتبه هنا يصبح ذاكرة دائمة. تحقّق من المصدر الرسمي قبل النشر.
        </div>

        <div className="mt-auto space-y-3 border-t border-gold-500/12 pt-4">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-full
                             bg-gold-500/15 text-sm font-bold text-gold-300">
              {staff.name[0]?.toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-gold-200">{staff.name}</p>
              <p className="text-[10px] text-gold-500">
                {staff.role === "admin" ? "مشرف عام" : "محرّر"}
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <Link href="/" target="_blank"
              className="flex-1 rounded-lg border border-gold-500/25 py-2 text-center
                         text-[11px] text-gold-300 hover:bg-gold-500/10">
              🌐 الموقع
            </Link>
            <button onClick={logout}
              className="flex-1 rounded-lg border border-red-500/25 py-2 text-center
                         text-[11px] text-red-400 hover:bg-red-500/12">
              خروج ↩
            </button>
          </div>
        </div>
      </aside>

      {/* ═══ الجوال ═══ */}
      <div className="flex-1 overflow-x-hidden">
        <header className="sticky top-0 z-40 flex items-center justify-between
                           border-b border-gold-500/15 bg-night-950/90 px-4 py-3
                           backdrop-blur-xl md:hidden">
          <button onClick={() => setOpen((o) => !o)} aria-label="القائمة"
            className="grid h-9 w-9 place-items-center rounded-lg border
                       border-gold-500/25 text-gold-300">
            {open ? "✕" : "☰"}
          </button>
          <span className="font-display text-lg text-gold-300">لوحة الإدارة</span>
          <button onClick={logout} className="text-[11px] text-red-400">خروج</button>
        </header>

        {open && (
          <div className="border-b border-gold-500/15 bg-night-900/95 p-4 backdrop-blur-xl md:hidden">
            <Nav />
          </div>
        )}

        {children}
      </div>
    </div>
  );
}
