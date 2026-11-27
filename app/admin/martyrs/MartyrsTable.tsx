// app/admin/martyrs/MartyrsTable.tsx
"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase/client";
import { normalizeArabic } from "@/lib/arabic";
import { inp } from "@/components/admin/FormFields";

const TABS = [
  { v: "all", l: "الكل" }, { v: "published", l: "منشور" },
  { v: "review", l: "مراجعة" }, { v: "draft", l: "مسودة" },
  { v: "archived", l: "مؤرشف" },
];
const PER = 20;

export default function MartyrsTable({ initialStatus }: { initialStatus: string }) {
  const [status, setStatus] = useState(initialStatus);
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [sel, setSel] = useState<number[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    let b = supabase().from("martyrs")
      .select("id,slug,full_name,family_name,main_image,status,birth_governorate,front,death_date,candles_count,views_count",
              { count: "exact" });

    if (status !== "all") b = b.eq("status", status);
    if (q.trim()) b = b.ilike("search_doc", `%${normalizeArabic(q)}%`);

    const { data, count } = await b
      .order("updated_at", { ascending: false })
      .range(page * PER, page * PER + PER - 1);

    setRows(data ?? []); setTotal(count ?? 0); setLoading(false);
  }, [status, q, page]);

  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);
  useEffect(() => { setPage(0); setSel([]); }, [status, q]);

  async function bulk(newStatus: string) {
    if (!sel.length || !confirm(`تغيير حالة ${sel.length} سجلاً؟`)) return;
    await supabase().from("martyrs").update({ status: newStatus }).in("id", sel);
    setSel([]); load();
  }

  async function remove(id: number, name: string) {
    if (!confirm(`حذف «${name}» نهائياً؟ لا يمكن التراجع.`)) return;
    await supabase().from("martyrs").delete().eq("id", id);
    load();
  }

  const badge = (s: string) => ({
    published: "bg-emerald-500/20 text-emerald-400",
    review: "bg-flame-500/20 text-flame-300",
    draft: "bg-gold-500/20 text-gold-300",
    archived: "bg-night-700 text-gold-200/40",
  }[s] ?? "");

  const label = (s: string) => ({
    published: "منشور", review: "مراجعة", draft: "مسودة", archived: "مؤرشف",
  }[s] ?? s);

  const pages = Math.ceil(total / PER);

  return (
    <div className="space-y-6 p-6 md:p-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl text-gold-300">
          الشهداء <span className="text-sm text-gold-200/40 tabular-nums">
            ({total.toLocaleString("ar-EG")})</span>
        </h1>
        <Link href="/admin/martyrs/new"
          className="rounded-full bg-gradient-to-l from-gold-600 to-gold-400 px-6 py-2.5
                     text-sm font-bold text-night-950">➕ إضافة</Link>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <input className={`${inp} max-w-xs`} placeholder="بحث بالاسم أو اللقب..."
               value={q} onChange={e => setQ(e.target.value)} />
        <div className="flex flex-wrap gap-2">
          {TABS.map(t => (
            <button key={t.v} onClick={() => setStatus(t.v)}
              className={`rounded-full px-4 py-1.5 text-xs transition
                ${status === t.v ? "bg-gold-500 font-bold text-night-950"
                                 : "border border-gold-500/25 text-gold-200/60"}`}>
              {t.l}
            </button>
          ))}
        </div>
      </div>

      {!!sel.length && (
        <div className="glass flex flex-wrap items-center gap-3 p-4 text-xs">
          <span className="text-gold-300">محدَّد: {sel.length}</span>
          <button onClick={() => bulk("published")}
            className="rounded-full bg-emerald-500/20 px-4 py-1.5 text-emerald-400">نشر</button>
          <button onClick={() => bulk("draft")}
            className="rounded-full bg-gold-500/20 px-4 py-1.5 text-gold-300">تحويل لمسودة</button>
          <button onClick={() => bulk("archived")}
            className="rounded-full border border-gold-500/25 px-4 py-1.5 text-gold-200/60">أرشفة</button>
          <button onClick={() => setSel([])} className="text-gold-200/40">إلغاء التحديد</button>
        </div>
      )}

      <div className="glass overflow-x-auto">
        <table className="w-full text-right text-xs">
          <thead className="border-b border-gold-500/15 text-gold-200/45">
            <tr>
              <th className="p-3 w-10">
                <input type="checkbox" className="accent-[#C9A227]"
                  checked={!!rows.length && sel.length === rows.length}
                  onChange={e => setSel(e.target.checked ? rows.map(r => r.id) : [])} />
              </th>
              <th className="p-3">الشهيد</th>
              <th className="p-3">المحافظة</th>
              <th className="p-3">الجبهة</th>
              <th className="p-3">الاستشهاد</th>
              <th className="p-3">التفاعل</th>
              <th className="p-3">الحالة</th>
              <th className="p-3">إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {loading && Array.from({ length: 6 }).map((_, i) => (
              <tr key={i}><td colSpan={8} className="p-2">
                <div className="h-12 animate-pulse rounded-lg bg-night-850" /></td></tr>
            ))}

            {!loading && rows.map(m => (
              <tr key={m.id} className="border-b border-gold-500/8 hover:bg-gold-500/5">
                <td className="p-3">
                  <input type="checkbox" className="accent-[#C9A227]"
                    checked={sel.includes(m.id)}
                    onChange={e => setSel(s => e.target.checked
                      ? [...s, m.id] : s.filter(x => x !== m.id))} />
                </td>
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    {m.main_image
                      ? <img src={`${m.main_image}?tr=w-80,h-100`} alt=""
                             className="h-11 w-9 rounded-md object-cover" />
                      : <span className="grid h-11 w-9 place-items-center rounded-md
                                         bg-night-850 text-gold-500/40">🕊️</span>}
                    <div>
                      <p className="font-semibold text-gold-200">{m.full_name}</p>
                      <p className="text-[10px] text-gold-500/70">{m.family_name}</p>
                    </div>
                  </div>
                </td>
                <td className="p-3 text-gold-200/60">{m.birth_governorate ?? "—"}</td>
                <td className="p-3 text-gold-200/60">{m.front ?? "—"}</td>
                <td className="p-3 text-gold-200/60 tabular-nums">
                  {m.death_date ? new Date(m.death_date).toLocaleDateString("ar-EG") : "—"}
                </td>
                <td className="p-3 text-gold-200/50 tabular-nums">
                  🕯️{m.candles_count} · 👁️{m.views_count}
                </td>
                <td className="p-3">
                  <span className={`rounded-full px-2.5 py-1 text-[10px] ${badge(m.status)}`}>
                    {label(m.status)}
                  </span>
                </td>
                <td className="p-3">
                  <div className="flex gap-2">
                    <Link href={`/admin/martyrs/${m.id}`}
                      className="text-gold-300 hover:text-gold-200">✏️</Link>
                    {m.status === "published" && (
                      <a href={`/martyrs/${m.slug}`} target="_blank"
                         className="text-emerald-400">👁️</a>
                    )}
                    <button onClick={() => remove(m.id, m.full_name)}
                      className="text-red-400 hover:text-red-300">🗑️</button>
                  </div>
                </td>
              </tr>
            ))}

            {!loading && !rows.length && (
              <tr><td colSpan={8} className="p-12 text-center text-gold-200/40">
                لا توجد سجلات مطابقة.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <div className="flex items-center justify-center gap-2 text-xs">
          <button disabled={page === 0} onClick={() => setPage(p => p - 1)}
            className="rounded-full border border-gold-500/25 px-4 py-2
                       text-gold-300 disabled:opacity-30">›</button>
          <span className="text-gold-200/50 tabular-nums">
            {(page + 1).toLocaleString("ar-EG")} / {pages.toLocaleString("ar-EG")}
          </span>
          <button disabled={page + 1 >= pages} onClick={() => setPage(p => p + 1)}
            className="rounded-full border border-gold-500/25 px-4 py-2
                       text-gold-300 disabled:opacity-30">‹</button>
        </div>
      )}
    </div>
  );
}
