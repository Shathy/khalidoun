// app/admin/contributions/page.tsx
"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { inp } from "@/components/admin/FormFields";

const TABS = [
  { v: "new", l: "📥 جديدة" }, { v: "reviewing", l: "🔎 قيد المراجعة" },
  { v: "accepted", l: "✅ مقبولة" }, { v: "rejected", l: "✖️ مرفوضة" },
];

export default function Contributions() {
  const router = useRouter();
  const [tab, setTab] = useState("new");
  const [rows, setRows] = useState<any[]>([]);
  const [note, setNote] = useState<Record<number, string>>({});

  const load = () => supabase().from("contributions")
    .select("*").eq("status", tab).order("created_at", { ascending: false })
    .then(({ data }) => setRows(data ?? []));

  useEffect(() => { load(); }, [tab]);

  const setStatus = async (id: number, status: string) => {
    await supabase().from("contributions")
      .update({ status, admin_note: note[id] ?? null }).eq("id", id);
    load();
  };

  // تحويل المساهمة إلى مسودة شهيد جاهزة للتحرير
  async function convert(c: any) {
    const { data, error } = await supabase().from("martyrs").insert({
      full_name: c.martyr_name, family_name: c.family_name,
      death_governorate: c.governorate, death_district: c.district,
      death_date: c.death_date, front: c.front,
      biography: c.details, main_image: c.image_url,
      main_image_file_id: c.image_file_id, status: "draft",
      source_ref: `مساهمة #${c.id} — ${c.sender_name}`,
    }).select().single();

    if (error) return alert("فشل التحويل: " + error.message);

    await supabase().from("contributions")
      .update({ status: "accepted", linked_martyr_id: data.id }).eq("id", c.id);

    router.push(`/admin/martyrs/${data.id}`);
  }

  return (
    <div className="space-y-6 p-6 md:p-10">
      <h1 className="font-display text-3xl text-gold-300">📥 مساهمات الجمهور</h1>

      <div className="flex flex-wrap gap-2">
        {TABS.map(t => (
          <button key={t.v} onClick={() => setTab(t.v)}
            className={`rounded-full px-5 py-2 text-xs transition
              ${tab === t.v ? "bg-gold-500 font-bold text-night-950"
                            : "border border-gold-500/25 text-gold-200/60"}`}>
            {t.l}
          </button>
        ))}
      </div>

      {!rows.length && (
        <p className="glass p-12 text-center text-sm text-gold-200/40">لا توجد مساهمات هنا.</p>
      )}

      <ul className="grid gap-4 lg:grid-cols-2">
        {rows.map(c => (
          <li key={c.id} className="glass space-y-4 p-6">
            <div className="flex gap-4">
              {c.image_url
                ? <img src={`${c.image_url}?tr=w-160,h-200`} alt=""
                       className="h-28 w-22 shrink-0 rounded-xl object-cover" />
                : <span className="grid h-28 w-20 shrink-0 place-items-center
                                   rounded-xl bg-night-850 text-2xl">🕊️</span>}
              <div className="min-w-0 flex-1 space-y-1 text-xs">
                <p className="font-display text-lg text-gold-300">{c.martyr_name}</p>
                {c.family_name && <p className="text-gold-500">{c.family_name}</p>}
                <p className="text-gold-200/55">
                  📍 {[c.district, c.governorate].filter(Boolean).join(" – ") || "—"}
                </p>
                <p className="text-gold-200/55">⚔️ {c.front ?? "—"}</p>
                <p className="text-gold-200/55 tabular-nums">
                  🕊️ {c.death_date ? new Date(c.death_date).toLocaleDateString("ar-EG") : "—"}
                </p>
              </div>
            </div>

            {c.details && (
              <p className="max-h-32 overflow-y-auto whitespace-pre-line rounded-xl
                            bg-night-900/50 p-3 text-[11px] leading-loose text-gold-200/70">
                {c.details}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2
                            border-t border-gold-500/12 pt-3 text-[11px]">
              <span className="text-gold-200/50">
                ✍️ {c.sender_name}{c.relation && ` — ${c.relation}`}
                {c.sender_phone && <span dir="ltr" className="mr-2 text-gold-500">{c.sender_phone}</span>}
              </span>
              <span className="text-gold-200/30">
                {new Date(c.created_at).toLocaleDateString("ar-EG")}
              </span>
            </div>

            {tab !== "accepted" && (
              <>
                <input className={`${inp} text-xs`} placeholder="ملاحظة إدارية (اختياري)"
                  value={note[c.id] ?? ""} 
                  onChange={e => setNote(n => ({ ...n, [c.id]: e.target.value }))} />

                <div className="flex flex-wrap gap-2">
                  <button onClick={() => convert(c)}
                    className="rounded-full bg-gradient-to-l from-gold-600 to-gold-400 px-5 py-2
                               text-[11px] font-bold text-night-950">
                    ✨ تحويل إلى مسودة شهيد
                  </button>
                  {tab === "new" && (
                    <button onClick={() => setStatus(c.id, "reviewing")}
                      className="rounded-full border border-gold-500/30 px-5 py-2
                                 text-[11px] text-gold-300">🔎 قيد المراجعة</button>
                  )}
                  <button onClick={() => setStatus(c.id, "rejected")}
                    className="rounded-full border border-red-500/30 px-5 py-2
                               text-[11px] text-red-400">✖️ رفض</button>
                </div>
              </>
            )}

            {c.linked_martyr_id && (
              <a href={`/admin/martyrs/${c.linked_martyr_id}`}
                className="inline-block text-[11px] text-emerald-400">
                ↩️ فتح صفحة الشهيد المرتبطة
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
