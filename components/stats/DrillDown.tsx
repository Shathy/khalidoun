// components/stats/DrillDown.tsx
"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/lib/supabase/client";

type Level = "governorate" | "district" | "sub_district" | "front" | "site" | "unit";
const NEXT: Partial<Record<Level, Level>> = {
  governorate: "district", district: "sub_district", front: "site",
};
const LABEL: Record<Level, string> = {
  governorate: "المحافظات", district: "المديريات", sub_district: "العزل",
  front: "الجبهات", site: "المواقع", unit: "الوحدات",
};

export default function DrillDown({ root = "governorate" as Level }) {
  const [path, setPath] = useState<{ level: Level; parent: string | null }[]>([{ level: root, parent: null }]);
  const [rows, setRows] = useState<{ name: string; value: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const cur = path[path.length - 1];

  useEffect(() => {
    setLoading(true);
    supabase().rpc("stats_drilldown", { level: cur.level, parent: cur.parent })
      .then(({ data }) => { setRows(data ?? []); setLoading(false); });
  }, [cur.level, cur.parent]);

  const canGoDeeper = !!NEXT[cur.level];
  const max = Math.max(...rows.map(r => r.value), 1);

  return (
    <div className="glass gold-frame p-6">
      {/* المسار */}
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs">
        {path.map((p, i) => (
          <span key={i} className="flex items-center gap-2">
            <button
              onClick={() => setPath(path.slice(0, i + 1))}
              className={`rounded-full px-3 py-1.5 transition ${
                i === path.length - 1
                  ? "bg-gold-500 font-bold text-night-950"
                  : "border border-gold-500/30 text-gold-200/70 hover:bg-gold-500/10"}`}>
              {p.parent ?? LABEL[p.level]}
            </button>
            {i < path.length - 1 && <span className="text-gold-500/40">‹</span>}
          </span>
        ))}
      </nav>

      <h3 className="mb-4 font-display text-lg text-gold-300">
        {LABEL[cur.level]}
        <span className="mr-2 text-xs text-gold-200/40 tabular-nums">({rows.length})</span>
      </h3>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) =>
            <div key={i} className="h-12 animate-pulse rounded-xl bg-night-850" />)}
        </div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.ul key={cur.level + cur.parent}
            initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }}
            className="grid gap-2 md:grid-cols-2">
            {rows.map((r, i) => {
              const pct = (r.value / max) * 100;
              return (
                <motion.li key={r.name}
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * .025 }}>
                  <div
                    onClick={() => canGoDeeper &&
                      setPath([...path, { level: NEXT[cur.level]!, parent: r.name }])}
                    className={`relative overflow-hidden rounded-xl border border-gold-500/15
                                bg-night-900/50 px-4 py-3 transition
                                ${canGoDeeper ? "cursor-pointer hover:border-gold-500/60" : ""}`}>
                    <div className="absolute inset-y-0 right-0 bg-gold-500/10"
                         style={{ width: `${pct}%` }} />
                    <div className="relative flex items-center justify-between">
                      <span className="text-sm font-semibold text-gold-200">{r.name}</span>
                      <span className="flex items-center gap-3">
                        <b className="text-sm text-gold-300 tabular-nums">
                          {r.value.toLocaleString("ar-EG")}
                        </b>
                        {canGoDeeper
                          ? <span className="text-gold-500/60">‹</span>
                          : <Link href={`/martyrs?${cur.level}=${encodeURIComponent(r.name)}`}
                              onClick={e => e.stopPropagation()}
                              className="rounded-full border border-emerald-500/40 px-2.5 py-0.5
                                         text-[10px] text-emerald-400 hover:bg-emerald-500/15">
                              عرض الشهداء
                            </Link>}
                      </span>
                    </div>
                  </div>
                </motion.li>
              );
            })}
          </motion.ul>
        </AnimatePresence>
      )}
    </div>
  );
}
