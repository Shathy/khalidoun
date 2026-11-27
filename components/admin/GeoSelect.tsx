// components/admin/GeoSelect.tsx
"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase/client";

export default function GeoSelect({
  value, onChange,
}: { value: number | null; onChange: (id: number | null) => void }) {
  const [govs, setGovs] = useState<any[]>([]);
  const [dists, setDists] = useState<any[]>([]);
  const [subs, setSubs] = useState<any[]>([]);
  const [g, setG] = useState<number | null>(null);
  const [d, setD] = useState<number | null>(null);

  useEffect(() => {
    supabase().from("governorates").select("id,name").order("name")
      .then(({ data }) => setGovs(data ?? []));
  }, []);

  // استرجاع السلسلة عند التعديل
  useEffect(() => {
    if (!value || g) return;
    supabase().from("sub_districts")
      .select("id, district_id, districts(id, governorate_id)")
      .eq("id", value).single()
      .then(({ data }: any) => {
        if (!data) return;
        setG(data.districts.governorate_id);
        setD(data.district_id);
      });
  }, [value, g]);

  useEffect(() => {
    if (!g) return setDists([]);
    supabase().from("districts").select("id,name").eq("governorate_id", g).order("name")
      .then(({ data }) => setDists(data ?? []));
  }, [g]);

  useEffect(() => {
    if (!d) return setSubs([]);
    supabase().from("sub_districts").select("id,name").eq("district_id", d).order("name")
      .then(({ data }) => setSubs(data ?? []));
  }, [d]);

  const cls = "w-full rounded-xl border border-gold-500/20 bg-night-900/60 px-4 py-3 text-sm outline-none focus:border-gold-500/60 disabled:opacity-40";

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <div>
        <label className="mb-2 block text-xs text-gold-200/60">المحافظة (الميلاد)</label>
        <select className={cls} value={g ?? ""}
          onChange={e => { setG(Number(e.target.value) || null); setD(null); onChange(null); }}>
          <option value="">— اختر —</option>
          {govs.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
        </select>
      </div>

      <div>
        <label className="mb-2 block text-xs text-gold-200/60">المديرية</label>
        <select className={cls} disabled={!g} value={d ?? ""}
          onChange={e => { setD(Number(e.target.value) || null); onChange(null); }}>
          <option value="">— اختر —</option>
          {dists.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
        </select>
      </div>

      <div>
        <label className="mb-2 block text-xs text-gold-200/60">العزلة</label>
        <select className={cls} disabled={!d} value={value ?? ""}
          onChange={e => onChange(Number(e.target.value) || null)}>
          <option value="">— اختر —</option>
          {subs.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
        </select>
      </div>
    </div>
  );
}
