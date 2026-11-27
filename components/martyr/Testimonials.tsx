// components/martyr/Testimonials.tsx
"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

type T = {
  id: number;
  author_name: string;
  relation?: string | null;
  content: string;
  created_at: string;
};

const MIN = 25;
const MAX = 1500;

export default function Testimonials({
  martyrId, martyrName, items,
}: { martyrId: number; martyrName?: string; items: T[] }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ author_name: "", relation: "", content: "", website: "" });
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState(false);

  const len = form.content.trim().length;
  const valid = form.author_name.trim().length >= 3 && len >= MIN && len <= MAX;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || state === "sending") return;

    setState("sending");
    setMsg(null);
    setErr(false);

    const r = await fetch("/api/testimonial", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ martyrId, ...form }),
    })
      .then((res) => res.json())
      .catch(() => ({ ok: false, message: "تعذّر الاتصال — تحقق من الشبكة." }));

    if (r.ok) {
      setState("done");
      setMsg(r.message ?? "🌿 شكراً لك. ستُنشر شهادتك بعد مراجعة المشرف.");
    } else {
      setState("idle");
      setErr(true);
      setMsg(r.message ?? "تعذّر الإرسال — حاول لاحقاً.");
    }
  }

  const field =
    "w-full rounded-xl border border-gold-500/20 bg-night-900/60 px-4 py-3 " +
    "text-sm text-gold-200 outline-none transition placeholder:text-gold-200/25 " +
    "focus:border-gold-500/60";

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl text-gold-300">
          قالوا عنه
          {items.length > 0 && (
            <span className="mr-2 text-sm text-gold-200/40 tabular-nums">
              ({items.length.toLocaleString("ar-EG")})
            </span>
          )}
        </h2>

        <button
          onClick={() => { setOpen((o) => !o); setMsg(null); }}
          className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-5 py-2
                     text-xs font-semibold text-emerald-400 transition hover:bg-emerald-500/20"
        >
          {open ? "إغلاق" : "＋ أضف شهادتك"}
        </button>
      </div>

      {/* ═══ نموذج الإرسال ═══ */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="glass gold-frame overflow-hidden"
          >
            {state === "done" ? (
              <div className="p-10 text-center">
                <p className="text-4xl">🌿</p>
                <p className="mt-4 font-display text-lg text-gold-300">وصلتنا شهادتك</p>
                <p className="mx-auto mt-2 max-w-md text-xs leading-loose text-gold-200/55">
                  {msg}
                </p>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-4 p-6">
                {/* 🍯 مصيدة البوتات — مخفية عن المستخدم */}
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-xs text-gold-200/60">
                      اسمك <span className="text-flame-300">*</span>
                    </label>
                    <input
                      required
                      maxLength={80}
                      className={field}
                      placeholder="الاسم الكامل"
                      value={form.author_name}
                      onChange={(e) => setForm({ ...form, author_name: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-xs text-gold-200/60">صلتك به</label>
                    <input
                      maxLength={60}
                      className={field}
                      placeholder="أخ، رفيق سلاح، جار، معلّم..."
                      value={form.relation}
                      onChange={(e) => setForm({ ...form, relation: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs text-gold-200/60">
                    شهادتك <span className="text-flame-300">*</span>
                  </label>
                  <textarea
                    required
                    rows={5}
                    maxLength={MAX}
                    className={`${field} resize-y leading-loose`}
                    placeholder={`اكتب ما تعرفه عن أخلاقه ومواقفه${martyrName ? ` — ${martyrName}` : ""}...`}
                    value={form.content}
                    onChange={(e) => setForm({ ...form, content: e.target.value })}
                  />
                  <div className="mt-1.5 flex items-center justify-between text-[10px]">
                    <span className="text-gold-200/35">
                      لا يُسمح بالروابط · تُراجَع كل شهادة قبل نشرها
                    </span>
                    <span
                      className={`tabular-nums ${
                        len < MIN ? "text-flame-300/70" : "text-gold-200/35"
                      }`}
                    >
                      {len.toLocaleString("ar-EG")} / {MAX.toLocaleString("ar-EG")}
                    </span>
                  </div>
                </div>

                {msg && (
                  <p className={`text-xs ${err ? "text-red-400" : "text-emerald-400"}`}>{msg}</p>
                )}

                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="submit"
                    disabled={!valid || state === "sending"}
                    className="rounded-full bg-gradient-to-l from-gold-600 to-gold-400 px-7 py-2.5
                               text-sm font-bold text-night-950 transition hover:brightness-110
                               disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {state === "sending" ? "جارٍ الإرسال..." : "إرسال للمراجعة"}
                  </button>
                  {len > 0 && len < MIN && (
                    <span className="text-[11px] text-flame-300/70">
                      اكتب {(MIN - len).toLocaleString("ar-EG")} حرفاً إضافياً على الأقل
                    </span>
                  )}
                </div>
              </form>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══ الشهادات المنشورة ═══ */}
      {items.length === 0 ? (
        <div className="glass p-10 text-center">
          <p className="text-3xl opacity-50">💬</p>
          <p className="mt-3 text-sm text-gold-200/45">لم تُضف شهادات بعد</p>
          <p className="mt-1 text-xs text-gold-200/30">
            كن أول من يوثّق ذكرى عنه — كلمةٌ صادقة تبقى.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((t, i) => (
            <motion.article
              key={t.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: Math.min(i * 0.07, 0.5) }}
              className="glass relative overflow-hidden p-6"
            >
              <span className="pointer-events-none absolute left-4 top-1 font-display
                               text-6xl leading-none text-gold-500/12 select-none">
                ❞
              </span>

              <p className="relative whitespace-pre-line text-[15px] leading-[2] text-gold-200/85">
                {t.content}
              </p>

              <footer className="mt-5 flex items-center gap-3 border-t border-gold-500/15 pt-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full
                                 bg-gold-500/15 font-bold text-gold-300">
                  {t.author_name.trim()[0] ?? "؟"}
                </span>
                <div className="min-w-0 flex-1 text-xs">
                  <p className="truncate font-semibold text-gold-200">{t.author_name}</p>
                  {t.relation && <p className="truncate text-gold-200/45">{t.relation}</p>}
                </div>
                <time className="shrink-0 text-[10px] text-gold-200/30">
                  {new Date(t.created_at).toLocaleDateString("ar-EG", {
                    year: "numeric", month: "short",
                  })}
                </time>
              </footer>
            </motion.article>
          ))}
        </div>
      )}
    </section>
  );
}
