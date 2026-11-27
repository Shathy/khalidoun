// app/admin/testimonials/page.tsx
"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase/client";

export default function ReviewTestimonials() {
  const [tab, setTab] = useState<"pending" | "approved">("pending");
  const [rows, setRows] = useState<any[]>([]);

  const load = () => supabase().from("martyr_testimonials")
    .select("*, martyrs(full_name, slug)")
    .eq("is_approved", tab === "approved")
    .order("created_at", { ascending: false })
    .then(({ data }) => setRows(data ?? []));

  useEffect(() => { load(); }, [tab]);

  const act = async (id: number, approved: boolean) => {
    await supabase().from("martyr_testimonials")
      .update({ is_approved: approved, reviewed_at: new Date().toISOString() })
      .eq("id", id);
    load();
  };

  const del = async (id: number) => {
    if (!confirm("حذف الشهادة نهائياً؟")) return;
    await supabase().from("martyr_testimonials").delete().eq("id", id);
    load();
  };

  return (
    <div className="mx-auto max-w-4xl p-6 md:p-10">
      <h1 className="mb-6 font-display text-3xl text-gold-300">💬 مراجعة الشهادات</h1>

      <div className="mb-6 flex gap-2">
        {([["pending","🕐 بانتظار المراجعة"],["approved","✅ المعتمدة"]] as const).map(([v, l]) => (
          <button key={v} onClick={() => setTab(v as any)}
            className={`rounded-full px-5 py-2 text-xs transition
              ${tab === v ? "bg-gold-500 font-bold text-night-950"
                          : "border border-gold-500/25 text-gold-200/60"}`}>
            {l}
          </button>
        ))}
      </div>

      {rows.length === 0 && (
        <p className="glass p-12 text-center text-sm text-gold-200/45">لا توجد عناصر.</p>
      )}

      <ul className="space-y-4">
        {rows.map(t => (
          <li key={t.id} className="glass p-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-gold-300">
                🕊️ <b>{t.martyrs?.full_name}</b>
              </span>
              <span className="text-gold-200/40">
                {new Date(t.created_at).toLocaleString("ar-EG")}
              </span>
            </div>

            <p className="whitespace-pre-line text-sm leading-loose text-gold-200/85">
              {t.content}
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3
                            border-t border-gold-500/15 pt-4">
              <p className="text-xs text-gold-200/60">
                ✍️ {t.author_name}{t.relation && ` — ${t.relation}`}
              </p>
              <div className="flex gap-2">
                {!t.is_approved ? (
                  <button onClick={() => act(t.id, true)}
                    className="rounded-full bg-emerald-500/20 px-5 py-2 text-xs font-bold
                               text-emerald-400 hover:bg-emerald-500/30">✅ اعتماد ونشر</button>
                ) : (
                  <button onClick={() => act(t.id, false)}
                    className="rounded-full border border-gold-500/30 px-5 py-2 text-xs
                               text-gold-300 hover:bg-gold-500/10">↩️ سحب النشر</button>
                )}
                <button onClick={() => del(t.id)}
                  className="rounded-full border border-red-500/30 px-5 py-2 text-xs
                             text-red-400 hover:bg-red-500/15">🗑️ حذف</button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
