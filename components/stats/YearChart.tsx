// components/stats/YearChart.tsx
"use client";
import { useState } from "react";
import { motion } from "framer-motion";

export default function YearChart({ rows }: { rows: { name: number; value: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const data = rows ?? [];
  const top = Math.max(...data.map(r => r.value), 1);

  return (
    <div className="glass p-6">
      <h3 className="mb-6 font-display text-xl text-gold-300">توزيع الاستشهاد عبر السنوات</h3>

      <div className="flex h-56 items-end gap-2 overflow-x-auto pb-2">
        {data.map((r, i) => {
          const h = (r.value / top) * 100;
          const active = hover === r.name;
          return (
            <div key={r.name}
              onMouseEnter={() => setHover(r.name)} onMouseLeave={() => setHover(null)}
              className="group relative flex min-w-[42px] flex-1 flex-col items-center justify-end gap-2">
              {active && (
                <span className="absolute -top-1 rounded-lg border border-gold-500/40
                                 bg-night-900 px-2.5 py-1 text-[11px] text-gold-300 tabular-nums">
                  {r.value.toLocaleString("ar-EG")} شهيد
                </span>
              )}
              <motion.div
                initial={{ height: 0 }} whileInView={{ height: `${h}%` }}
                viewport={{ once: true }}
                transition={{ duration: .8, delay: i * .04, ease: [.22, 1, .36, 1] }}
                className={`w-full rounded-t-lg transition-colors
                  ${active
                    ? "bg-gradient-to-t from-flame-500 to-flame-300 shadow-[0_0_24px_-4px_rgba(255,158,61,.7)]"
                    : "bg-gradient-to-t from-gold-600/70 to-gold-400/70"}`} />
              <span className="text-[10px] text-gold-200/50 tabular-nums">
                {r.name.toLocaleString("ar-EG", { useGrouping: false })}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
