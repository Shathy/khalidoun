// app/(public)/contribute/ContributeForm.tsx
"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Button, Field, inputCls } from "@/components/ui";
import ImageUploader from "@/components/admin/ImageUploader";

const REASONS: Record<string, string> = {
  rate_limited: "أرسلت عدة مساهمات مؤخراً — انتظر قليلاً من فضلك.",
  incomplete: "يرجى تعبئة اسم الشهيد واسمك على الأقل.",
  server: "تعذّر الإرسال — حاول لاحقاً.",
};

export default function ContributeForm() {
  const [f, setF] = useState<any>({});
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [err, setErr] = useState<string | null>(null);
  const set = (k: string, v: any) => setF((p: any) => ({ ...p, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null); setState("sending");
    const r = await fetch("/api/contribute", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(f),
    }).then(r => r.json()).catch(() => ({ ok: false, reason: "server" }));

    if (r.ok) setState("done");
    else { setErr(REASONS[r.reason] ?? "حدث خطأ."); setState("idle"); }
  }

  if (state === "done")
    return (
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
        className="glass gold-frame p-14 text-center">
        <p className="text-5xl">🌿</p>
        <h2 className="mt-4 font-display text-2xl text-gold-300">وصلتنا مساهمتك</h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-loose text-gold-200/55">
          شكراً لك. سيراجع الفريق البيانات ويتحقق من المصدر الرسمي، ثم تُنشأ
          صفحة الشهيد. جزاك الله خيراً على حفظ الذكرى.
        </p>
      </motion.div>
    );

  return (
    <form onSubmit={submit} className="glass gold-frame space-y-7 p-7">
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden"
             onChange={e => set("website", e.target.value)} />

      <section className="space-y-4">
        <h3 className="font-display text-lg text-gold-300">🕊️ بيانات الشهيد</h3>
        <div className="flex flex-wrap gap-7">
          <ImageUploader label="صورته (إن توفرت)" folder="/contributions" value={null}
            onChange={v => { set("image_url", v?.url ?? null); set("image_file_id", v?.fileId ?? null); }} />
          <div className="grid flex-1 gap-4 md:grid-cols-2">
            <Field label="الاسم الثلاثي *">
              <input required className={inputCls} placeholder="محمد أحمد علي"
                onChange={e => set("martyr_name", e.target.value)} />
            </Field>
            <Field label="اللقب / القبيلة">
              <input className={inputCls} onChange={e => set("family_name", e.target.value)} />
            </Field>
            <Field label="محافظة الميلاد">
              <input className={inputCls} onChange={e => set("governorate", e.target.value)} />
            </Field>
            <Field label="المديرية">
              <input className={inputCls} onChange={e => set("district", e.target.value)} />
            </Field>
            <Field label="تاريخ الاستشهاد">
              <input type="date" className={inputCls} onChange={e => set("death_date", e.target.value)} />
            </Field>
            <Field label="الجبهة">
              <input className={inputCls} onChange={e => set("front", e.target.value)} />
            </Field>
          </div>
        </div>

        <Field label="ما تعرفه عن سيرته" hint="النشأة، الأخلاق، المسيرة، قصة الاستشهاد...">
          <textarea rows={6} className={`${inputCls} leading-loose`}
            onChange={e => set("details", e.target.value)} />
        </Field>
      </section>

      <div className="h-px bg-gold-500/15" />

      <section className="space-y-4">
        <h3 className="font-display text-lg text-gold-300">✍️ بياناتك</h3>
        <div className="grid gap-4 md:grid-cols-3">
          <Field label="اسمك *">
            <input required className={inputCls} onChange={e => set("sender_name", e.target.value)} />
          </Field>
          <Field label="رقم للتواصل" hint="لن يُنشر — للتحقق فقط">
            <input dir="ltr" className={inputCls} onChange={e => set("sender_phone", e.target.value)} />
          </Field>
          <Field label="صلتك بالشهيد">
            <input className={inputCls} placeholder="أخ، رفيق سلاح..."
              onChange={e => set("relation", e.target.value)} />
          </Field>
        </div>
      </section>

      {err && <p className="text-xs text-red-400">{err}</p>}

      <div className="flex items-center gap-4">
        <Button type="submit" disabled={state === "sending"}>
          {state === "sending" ? "جارٍ الإرسال..." : "📤 إرسال المساهمة"}
        </Button>
        <p className="text-[11px] text-gold-200/35">
          تُراجَع كل مساهمة ولا تُنشر إلا بعد الاعتماد الرسمي.
        </p>
      </div>
    </form>
  );
}
