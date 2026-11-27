// app/(public)/stats/page.tsx
import type { Metadata } from "next";
import { sbServer } from "@/lib/supabase/server";
import StatCard from "@/components/stats/StatCard";
import BarList from "@/components/stats/BarList";
import YearChart from "@/components/stats/YearChart";
import FamilyCloud from "@/components/stats/FamilyCloud";
import DrillDown from "@/components/stats/DrillDown";

export const revalidate = 900;

export const metadata: Metadata = {
  title: "أرقام من نور | خالدون",
  description: "لوحة إحصائية تفاعلية توثّق أعداد الشهداء وتوزيعهم الجغرافي والقبلي والعسكري.",
};

export default async function StatsPage() {
  const sb = await sbServer();
  const [{ data: s }, { data: cloud }] = await Promise.all([
    sb.rpc("stats_overview"),
    sb.rpc("family_cloud", { p_limit: 140 }),
  ]);

  if (!s) {
    return (
      <main className="mx-auto max-w-7xl px-5 py-20 text-center text-gold-200/70">
        تعذر تحميل الإحصائيات حالياً.
      </main>
    );
  }

  const cards = [
    { label: "إجمالي الشهداء", value: s.total,         icon: "🕊️", accent: "gold" as const,    hint: "المنشورون في المنصة" },
    { label: "المحافظات",      value: s.governorates,  icon: "🗺️", accent: "emerald" as const, hint: "مواطن الميلاد" },
    { label: "المديريات",      value: s.districts,     icon: "📍", accent: "gold" as const },
    { label: "العزل",          value: s.sub_districts, icon: "🏘️", accent: "emerald" as const },
    { label: "الألقاب والقبائل", value: s.families,    icon: "👥", accent: "gold" as const },
    { label: "الجبهات",        value: s.fronts,        icon: "⚔️", accent: "emerald" as const },
    { label: "الوحدات العسكرية", value: s.units,       icon: "🎖️", accent: "gold" as const },
    { label: "الشموع المُنارة", value: s.candles,      icon: "🕯️", accent: "flame" as const,  hint: "تفاعل الزوار" },
  ];

  return (
    <main className="mx-auto max-w-7xl space-y-16 px-5 py-14">
      <header className="text-center">
        <h1 className="font-display text-5xl text-gold-300 md:text-6xl">أرقامٌ من نور</h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-loose text-gold-200/60">
          خلف كل رقمٍ هنا وجهٌ وقصةٌ وبيتٌ ينتظر. هذه ليست إحصاءات… بل ذاكرة وطن.
        </p>
      </header>

      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {cards.map(c => <StatCard key={c.label} {...c} />)}
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <BarList 
          title="الشهداء حسب المحافظة" 
          rows={s.by_gov ?? []} 
          max={14}
          queryParam="gov" 
        />
        <BarList 
          title="الشهداء حسب الجبهة" 
          rows={s.by_front ?? []} 
          max={14} 
          accent="emerald"
          queryParam="front" 
        />
      </section>

      <YearChart rows={(s.by_year ?? []).map((r: any) => ({ ...r, name: Number(r.name) }))} />

      <section className="space-y-5">
        <div>
          <h2 className="font-display text-2xl text-gold-300">🔻 التصفح التفصيلي</h2>
          <p className="mt-1 text-xs text-gold-200/45">
            محافظة ← مديرية ← عزلة ← شهداؤها &nbsp;|&nbsp; جبهة ← موقع ← شهداؤها
          </p>
        </div>
        <div className="grid gap-5 lg:grid-cols-2">
          <DrillDown root="governorate" />
          <DrillDown root="front" />
        </div>
      </section>

      <FamilyCloud rows={cloud ?? []} />
    </main>
  );
}
