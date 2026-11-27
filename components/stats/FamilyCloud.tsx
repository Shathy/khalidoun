// components/stats/FamilyCloud.tsx
"use client";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import FamilyPanel from "./FamilyPanel";

type Row = { name: string; value: number };

export default function FamilyCloud({ rows }: { rows: Row[] }) {
  const [active, setActive] = useState<string | null>(null);
  const [q, setQ] = useState("");

  const items = useMemo(() => {
    const list = rows ?? [];
    const max = Math.max(...list.map(r => r.value), 1);
    const min = Math.min(...list.map(r => r.value), 1);
    return list
      .filter(r => r.name.includes(q.trim()))
      .map(r => {
        const t = (r.value - min) / Math.max(max - min, 1);   // 0..1
        return {
          ...r,
          size: 13 + t * 30,                                   // 13px → 43px
          weight: t > .66 ? 800 : t > .33 ? 700 : 500,
          opacity: 0.5 + t * 0.5,
          tone: t > .72 ? "text-flame-300" : t > .4 ? "text-gold-300" : "text-gold-200/70",
        };
      })
      .sort(() => Math.random() - 0.5);                        // توزيع سحابي
  }, [rows, q]);

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl text-gold-300">☁️ سحابة الألقاب</h2>
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث عن لقب..."
          className="rounded-full border border-gold-500/25 bg-night-900/70 px-5 py-2 text-sm
                     outline-none transition focus:border-gold-500/70" />
      </div>

      <div className="glass gold-frame flex flex-wrap items-center justify-center gap-x-5 gap-y-3 p-8">
        {items.map((it, i) => (
          <motion.button
            key={it.name}
            initial={{ opacity: 0, scale: .6 }}
            whileInView={{ opacity: it.opacity, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: Math.min(i * .012, .8), type: "spring", stiffness: 180 }}
            whileHover={{ scale: 1.18, opacity: 1 }}
            onClick={() => setActive(it.name)}
            style={{ fontSize: it.size, fontWeight: it.weight }}
            className={`font-display leading-none transition-colors ${it.tone}
                        hover:text-flame-300 hover:drop-shadow-[0_0_12px_rgba(255,190,90,.7)]`}
            title={`${it.name} — ${it.value} شهيد`}
          >
            {it.name}
          </motion.button>
        ))}

        {items.length === 0 && (
          <p className="py-8 text-sm text-gold-200/40">لا توجد ألقاب مطابقة.</p>
        )}
      </div>

      {active && <FamilyPanel name={active} onClose={() => setActive(null)} />}
    </section>
  );
}
