// app/admin/page.tsx
import Link from "next/link";
import { sbServer } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const sb = await sbServer();

  const count = async (t: string, q: (b: any) => any) =>
    (await q(sb.from(t).select("*", { count: "exact", head: true }))).count ?? 0;

  const [published, drafts, review, pendingTesti, newContrib, totalCandles] = await Promise.all([
    count("martyrs", (b: any) => b.eq("status", "published")),
    count("martyrs", (b: any) => b.eq("status", "draft")),
    count("martyrs", (b: any) => b.eq("status", "review")),
    count("martyr_testimonials", (b: any) => b.eq("is_approved", false)),
    count("contributions", (b: any) => b.eq("status", "new")),
    sb.from("martyrs").select("candles_count").eq("status", "published")
      .then(({ data }) => (data ?? []).reduce((s, r) => s + (r.candles_count ?? 0), 0)),
  ]);

  const { data: recent } = await sb.from("audit_log")
    .select("*").order("created_at", { ascending: false }).limit(12);

  const { data: latest } = await sb.from("martyrs")
    .select("id, full_name, status, updated_at")
    .order("updated_at", { ascending: false }).limit(8);

  const cards = [
    { l: "منشور", v: published, i: "🕊️", h: "/admin/martyrs?status=published", c: "emerald" },
    { l: "مسودة", v: drafts, i: "📝", h: "/admin/martyrs?status=draft", c: "gold" },
    { l: "قيد المراجعة", v: review, i: "🔎", h: "/admin/martyrs?status=review", c: "gold" },
    { l: "شهادات بانتظارك", v: pendingTesti, i: "💬", h: "/admin/testimonials", c: "flame" },
    { l: "مساهمات جديدة", v: newContrib, i: "📥", h: "/admin/contributions", c: "flame" },
    { l: "شموع أُنيرت", v: totalCandles, i: "🕯️", h: "#", c: "flame" },
  ];

  const tone: Record<string, string> = {
    gold: "text-gold-300", emerald: "text-emerald-400", flame: "text-flame-300",
  };

  const AR_OP: Record<string, string> = {
    INSERT: "أنشأ", UPDATE: "عدّل", DELETE: "حذف",
  };

  return (
    <div className="space-y-10 p-6 md:p-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-gold-300">لوحة القيادة</h1>
          <p className="mt-1 text-xs text-gold-200/45">
            {new Date().toLocaleDateString("ar-EG-u-nu-arab",
              { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
        <Link href="/admin/martyrs/new"
          className="rounded-full bg-gradient-to-l from-gold-600 to-gold-400 px-7 py-3
                     text-sm font-bold text-night-950 hover:brightness-110">
          ➕ إضافة شهيد
        </Link>
      </header>

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        {cards.map(c => (
          <Link key={c.l} href={c.h} className="glass p-5 transition hover:border-gold-500/50">
            <p className="text-2xl">{c.i}</p>
            <p className={`mt-2 font-display text-3xl tabular-nums ${tone[c.c]}`}>
              {c.v.toLocaleString("ar-EG")}
            </p>
            <p className="mt-1 text-[11px] text-gold-200/55">{c.l}</p>
          </Link>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* آخر التعديلات */}
        <section className="glass p-6">
          <h2 className="mb-4 font-display text-lg text-gold-300">🕐 آخر النشاطات</h2>
          <ul className="space-y-2.5">
            {(recent ?? []).map(a => (
              <li key={a.id} className="flex items-start justify-between gap-3
                                        border-b border-gold-500/8 pb-2.5 text-xs">
                <span className="text-gold-200/75">
                  {AR_OP[a.action] ?? a.action} سجلّ رقم
                  <b className="mx-1 text-gold-300">#{a.record_id}</b>
                  {a.new_status === "published" && (
                    <span className="mr-1 rounded-full bg-emerald-500/20 px-2 py-0.5
                                     text-[9px] text-emerald-400">نشر</span>
                  )}
                  {!!a.changed?.length && (
                    <span className="mr-1 text-gold-200/35">
                      ({a.changed.slice(0, 3).join("، ")}
                      {a.changed.length > 3 ? "…" : ""})
                    </span>
                  )}
                </span>
                <span className="shrink-0 text-[10px] text-gold-200/30">
                  {new Date(a.created_at).toLocaleString("ar-EG",
                    { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                </span>
              </li>
            ))}
            {!recent?.length && <p className="text-xs text-gold-200/35">لا نشاط بعد.</p>}
          </ul>
        </section>

        {/* آخر ما عُدّل */}
        <section className="glass p-6">
          <h2 className="mb-4 font-display text-lg text-gold-300">📄 آخر السجلات</h2>
          <ul className="space-y-2">
            {(latest ?? []).map(m => (
              <li key={m.id}>
                <Link href={`/admin/martyrs/${m.id}`}
                  className="flex items-center justify-between rounded-lg px-3 py-2.5
                             text-xs transition hover:bg-gold-500/8">
                  <span className="text-gold-200/85">{m.full_name}</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px]
                    ${m.status === "published"
                      ? "bg-emerald-500/20 text-emerald-400"
                      : "bg-gold-500/20 text-gold-300"}`}>
                    {m.status === "published" ? "منشور"
                      : m.status === "review" ? "مراجعة"
                      : m.status === "archived" ? "مؤرشف" : "مسودة"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
