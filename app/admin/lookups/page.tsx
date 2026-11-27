// app/admin/lookups/page.tsx
"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase/client";
import { normalizeArabic } from "@/lib/arabic";
import { inp } from "@/components/admin/FormFields";

const TABLES = [
  { v: "families", l: "🏷️ الألقاب والقبائل", col: "martyrs_count" },
  { v: "fronts", l: "⚔️ الجبهات", col: null },
  { v: "military_units", l: "🎖️ الوحدات العسكرية", col: null },
] as const;

export default function Lookups() {
  const [table, setTable] = useState<string>("families");
  const [rows, setRows] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [merge, setMerge] = useState<{ from: string; to: string } | null>(null);

  const cfg = TABLES.find(t => t.v === table)!;

  const load = () => supabase().from(table)
    .select("*").order(cfg.col ?? "name", { ascending: !cfg.col })
    .then(({ data }) => setRows(data ?? []));

  useEffect(() => { load(); }, [table]);

  const filtered = rows.filter(r => normalizeArabic(r.name).includes(normalizeArabic(q)));

  // 🔗 دمج لقبين مكتوبين بصيغتين مختلفتين
  async function doMerge() {
    if (!merge?.from || !merge?.to || merge.from === merge.to) return;
    if (!confirm(`نقل كل شهداء «${merge.from}» إلى «${merge.to}» ثم حذف الأول؟`)) return;

    const field = table === "families" ? "family_name"
                : table === "fronts" ? "front" : "military_unit";
    const payload = table === "families" ? { family_name: merge.to }
                  : table === "fronts" ? { front: merge.to }
                  : { military_unit: merge.to };

    await supabase().from("martyrs").update(payload).eq(field, merge.from);
    await supabase().from(table).delete().eq("name", merge.from);
    setMerge(null); load();
  }

  async function rename(id: number, old: string) {
    const name = prompt("الاسم الصحيح:", old); if (!name || name === old) return;
    const field = table === "families" ? "family_name"
                : table === "fronts" ? "front" : "military_unit";
    const payload = table === "families" ? { family_name: name }
                  : table === "fronts" ? { front: name }
                  : { military_unit: name };

    await supabase().from("martyrs").update(payload).eq(field, old);
    await supabase().from(table).update({ name }).eq("id", id);
    load();
  }

  return (
    <div className="space-y-6 p-6 md:p-10">
      <header>
        <h1 className="font-display text-3xl text-gold-300">🏷️ المراجع والمسميات</h1>
        <p className="mt-1.5 text-xs text-gold-200/45">
          وحّد المسميات المكرّرة لضمان دقة الإحصاءات وسحابة الألقاب.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        {TABLES.map(t => (
          <button key={t.v} onClick={() => { setTable(t.v); setQ(""); }}
            className={`rounded-full px-5 py-2 text-xs transition
              ${table === t.v ? "bg-gold-500 font-bold text-night-950"
                              : "border border-gold-500/25 text-gold-200/60"}`}>
            {t.l}
          </button>
        ))}
        <input className={`${inp} max-w-xs text-xs`} placeholder="بحث..."
          value={q} onChange={e => setQ(e.target.value)} />
      </div>

      {/* أداة الدمج */}
      <div className="glass flex flex-wrap items-end gap-3 p-5">
        <div>
          <label className="mb-1.5 block text-[11px] text-gold-200/50">دمج من (يُحذف)</label>
          <input className={`${inp} w-52 text-xs`} value={merge?.from ?? ""}
            onChange={e => setMerge(m => ({ from: e.target.value, to: m?.to ?? "" }))} />
        </div>
        <span className="pb-3 text-gold-500">←</span>
        <div>
          <label className="mb-1.5 block text-[11px] text-gold-200/50">إلى (يبقى)</label>
          <input className={`${inp} w-52 text-xs`} value={merge?.to ?? ""}
            onChange={e => setMerge(m => ({ from: m?.from ?? "", to: e.target.value }))} />
        </div>
        <button onClick={doMerge}
          className="rounded-full bg-emerald-500/20 px-6 py-3 text-xs font-bold text-emerald-400">
          🔗 تنفيذ الدمج
        </button>
      </div>

      <div className="glass overflow-hidden">
        <ul className="max-h-[560px] divide-y divide-gold-500/8 overflow-y-auto">
          {filtered.map(r => (
            <li key={r.id} className="group flex items-center justify-between px-5 py-3 text-xs
                                      hover:bg-gold-500/5">
              <span className="text-gold-200/85">{r.name}</span>
              <span className="flex items-center gap-3">
                {cfg.col && (
                  <span className="text-[10px] text-gold-500 tabular-nums">
                    {r[cfg.col] ?? 0} شهيد
                  </span>
                )}
                <button onClick={() => rename(r.id, r.name)}
                  className="text-gold-500 opacity-0 transition group-hover:opacity-100">✏️</button>
                <button onClick={() => setMerge({ from: r.name, to: "" })}
                  className="text-emerald-400 opacity-0 transition group-hover:opacity-100">🔗</button>
              </span>
            </li>
          ))}
          {!filtered.length && (
            <li className="p-10 text-center text-xs text-gold-200/35">لا نتائج.</li>
          )}
        </ul>
      </div>
    </div>
  );
}
