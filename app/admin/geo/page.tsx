// app/admin/geo/page.tsx
"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase/client";
import { inp } from "@/components/admin/FormFields";

export default function GeoAdmin() {
  const [govs, setGovs] = useState<any[]>([]);
  const [dists, setDists] = useState<any[]>([]);
  const [subs, setSubs] = useState<any[]>([]);
  const [g, setG] = useState<number | null>(null);
  const [d, setD] = useState<number | null>(null);
  const [nv, setNv] = useState({ g: "", d: "", s: "" });

  const loadG = () => supabase().from("governorates").select("*").order("name")
    .then(({ data }) => setGovs(data ?? []));

  useEffect(() => { loadG(); }, []);
  useEffect(() => {
    if (!g) return setDists([]);
    supabase().from("districts").select("*").eq("governorate_id", g).order("name")
      .then(({ data }) => setDists(data ?? []));
  }, [g]);
  useEffect(() => {
    if (!d) return setSubs([]);
    supabase().from("sub_districts").select("*").eq("district_id", d).order("name")
      .then(({ data }) => setSubs(data ?? []));
  }, [d]);

  const reload = () => { const _g = g, _d = d; setG(null); setD(null);
                         setTimeout(() => { setG(_g); setD(_d); }, 0); };

  async function add(kind: "g" | "d" | "s") {
    const name = nv[kind].trim(); if (!name) return;
    if (kind === "g") { await supabase().from("governorates").insert({ name }); loadG(); }
    if (kind === "d") { await supabase().from("districts").insert({ name, governorate_id: g }); reload(); }
    if (kind === "s") { await supabase().from("sub_districts").insert({ name, district_id: d }); reload(); }
    setNv(v => ({ ...v, [kind]: "" }));
  }

  async function rename(table: string, id: number, old: string) {
    const name = prompt("الاسم الجديد:", old); if (!name || name === old) return;
    await supabase().from(table).update({ name }).eq("id", id);
    table === "governorates" ? loadG() : reload();
  }

  async function del(table: string, id: number) {
    if (!confirm("سيُحذف مع كل ما تحته. متأكد؟")) return;
    const { error } = await supabase().from(table).delete().eq("id", id);
    if (error) return alert("تعذّر الحذف — قد يكون مرتبطاً بشهداء.");
    table === "governorates" ? loadG() : reload();
  }

  const Col = ({ title, items, table, sel, onSel, kind, disabled }: any) => (
    <div className="glass flex flex-col p-5">
      <h3 className="mb-4 font-display text-lg text-gold-300">
        {title} <span className="text-xs text-gold-200/35">({items.length})</span>
      </h3>

      <ul className="mb-4 max-h-[420px] flex-1 space-y-1 overflow-y-auto">
        {items.map((it: any) => (
          <li key={it.id}
            className={`group flex items-center justify-between rounded-lg px-3 py-2 text-xs
              ${sel === it.id ? "bg-gold-500/15 text-gold-300" : "text-gold-200/70 hover:bg-gold-500/8"}`}>
            <button onClick={() => onSel?.(it.id)} className="flex-1 text-right">{it.name}</button>
            <span className="flex gap-1.5 opacity-0 transition group-hover:opacity-100">
              <button onClick={() => rename(table, it.id, it.name)} className="text-gold-500">✏️</button>
              <button onClick={() => del(table, it.id)} className="text-red-400">✕</button>
            </span>
          </li>
        ))}
        {!items.length && (
          <p className="py-6 text-center text-[11px] text-gold-200/30">
            {disabled ? "اختر من العمود المجاور" : "لا عناصر"}
          </p>
        )}
      </ul>

      <div className="flex gap-2">
        <input className={`${inp} text-xs`} disabled={disabled} placeholder="إضافة جديد..."
          value={nv[kind as "g"]} onChange={e => setNv(v => ({ ...v, [kind]: e.target.value }))}
          onKeyDown={e => e.key === "Enter" && add(kind)} />
        <button onClick={() => add(kind)} disabled={disabled}
          className="shrink-0 rounded-xl bg-gold-500 px-4 text-xs font-bold
                     text-night-950 disabled:opacity-30">+</button>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 p-6 md:p-10">
      <header>
        <h1 className="font-display text-3xl text-gold-300">🗺️ التقسيم الجغرافي</h1>
        <p className="mt-1.5 text-xs text-gold-200/45">
          محافظة ← مديرية ← عزلة. الحذف يمنع تلقائياً إن كان العنصر مرتبطاً بشهداء.
        </p>
      </header>

      <div className="grid gap-5 lg:grid-cols-3">
        <Col title="المحافظات" items={govs} table="governorates" kind="g"
             sel={g} onSel={(id: number) => { setG(id); setD(null); }} />
        <Col title="المديريات" items={dists} table="districts" kind="d"
             sel={d} onSel={setD} disabled={!g} />
        <Col title="العزل" items={subs} table="sub_districts" kind="s"
             disabled={!d} />
      </div>
    </div>
  );
}
