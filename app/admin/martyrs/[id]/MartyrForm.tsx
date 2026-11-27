// app/admin/martyrs/[id]/MartyrForm.tsx
"use client";
import { useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/lib/supabase/client";
import {
  TextField, AreaField, SelectField, CheckField,
  FormSection, FieldGrid, Divider,
} from "@/components/admin/FormFields";
import ImageUploader from "@/components/admin/ImageUploader";
import AutocompleteField from "@/components/admin/AutocompleteField";
import GeoSelect from "@/components/admin/GeoSelect";
import GalleryManager from "@/components/admin/GalleryManager";

const STEPS = [
  { id: 0, t: "البيانات الأساسية", i: "👤" },
  { id: 1, t: "الميلاد والاستشهاد", i: "🗺️" },
  { id: 2, t: "السيرة الذاتية",     i: "📖" },
  { id: 3, t: "ألبوم الوسائط",      i: "🖼️" },
  { id: 4, t: "المراجعة والنشر",    i: "✅" },
];

const STATUS_LABEL: Record<string, string> = {
  draft: "مسودة", review: "قيد المراجعة", published: "منشور", archived: "مؤرشف",
};

export default function MartyrForm({ initial }: { initial: any | null }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [f, setF] = useState<any>(
    initial ?? { status: "draft", children_count: 0, is_featured: false }
  );
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [toast, setToast] = useState<{ t: string; ok: boolean } | null>(null);

  /** ✅ مُستقر عبر useCallback — لا يعيد إنشاء الحقول */
  const set = useCallback((k: string, v: any) => {
    setF((p: any) => ({ ...p, [k]: v }));
    setDirty(true);
  }, []);

  const notify = (t: string, ok = true) => {
    setToast({ t, ok });
    setTimeout(() => setToast(null), 3600);
  };

  /* ═══ قائمة التحقق ═══ */
  const checklist = useMemo(() => [
    { l: "الاسم الثلاثي",        ok: !!f.full_name?.trim() },
    { l: "الصورة الرئيسية",      ok: !!f.main_image },
    { l: "تاريخ الاستشهاد",      ok: !!f.death_date },
    { l: "مكان الميلاد (عزلة)",  ok: !!f.sub_district_id },
    { l: "الجبهة",              ok: !!f.front?.trim() },
    { l: "نبذة أو قصة الاستشهاد", ok: !!(f.biography?.trim() || f.bio_martyrdom?.trim()) },
    { l: "المرجع الرسمي",        ok: !!f.source_ref?.trim() },
  ], [f]);

  const ready = checklist.every((c) => c.ok);

  /* ═══ الحفظ ═══ */
  async function save(status?: string) {
    if (!f.full_name?.trim()) {
      setStep(0);
      return notify("❌ اسم الشهيد مطلوب", false);
    }
    if (status === "published" && !ready) {
      setStep(4);
      return notify("❌ أكمل قائمة التحقق قبل النشر", false);
    }

    setSaving(true);

    const payload: any = { ...f, ...(status ? { status } : {}) };
    ["martyr_gallery", "martyr_testimonials", "search_doc", "death_year",
     "birth_month_day", "death_month_day", "created_at", "updated_at"]
      .forEach((k) => delete payload[k]);

    // تنظيف الفراغات
    Object.keys(payload).forEach((k) => {
      if (typeof payload[k] === "string" && payload[k].trim() === "") payload[k] = null;
    });

    const { data, error } = f.id
      ? await supabase().from("martyrs").update(payload).eq("id", f.id).select().single()
      : await supabase().from("martyrs").insert(payload).select().single();

    setSaving(false);

    if (error) return notify("❌ " + error.message, false);

    setF(data);
    setDirty(false);
    notify(
      status === "published" ? "✅ تم النشر بنجاح"
      : status === "archived" ? "📦 تم الأرشفة"
      : "💾 تم الحفظ"
    );

    if (!initial?.id && data?.id) router.replace(`/admin/martyrs/${data.id}`);
  }

  return (
    <div className="mx-auto max-w-4xl p-6 md:p-10">
      {/* ═══ الترويسة ═══ */}
      <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-gold-300">
            {f.id ? `تحرير: ${f.full_name}` : "إضافة شهيد جديد"}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
            <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold
              ${f.status === "published" ? "bg-emerald-500/20 text-emerald-400"
                : f.status === "review" ? "bg-flame-500/20 text-flame-300"
                : f.status === "archived" ? "bg-night-700 text-gold-200/40"
                : "bg-gold-500/20 text-gold-300"}`}>
              {STATUS_LABEL[f.status] ?? f.status}
            </span>
            {f.id && <span className="text-gold-200/35">#{f.id}</span>}
            {dirty && <span className="text-flame-300/80">● تغييرات غير محفوظة</span>}
          </div>
        </div>

        <div className="flex gap-2">
          <button onClick={() => save()} disabled={saving}
            className="rounded-full border border-gold-500/40 px-6 py-2.5 text-sm
                       text-gold-300 transition hover:bg-gold-500/12 disabled:opacity-50">
            {saving ? "..." : "💾 حفظ"}
          </button>
          {f.slug && f.status === "published" && (
            <a href={`/martyrs/${f.slug}`} target="_blank"
              className="rounded-full border border-emerald-500/40 px-5 py-2.5 text-sm
                         text-emerald-400 hover:bg-emerald-500/15">
              👁️
            </a>
          )}
        </div>
      </header>

      {/* ═══ شريط الخطوات ═══ */}
      <ol className="mb-8 flex flex-wrap gap-2">
        {STEPS.map((s) => (
          <li key={s.id}>
            <button onClick={() => setStep(s.id)}
              className={`rounded-full px-4 py-2 text-xs transition
                ${step === s.id
                  ? "bg-gold-500 font-bold text-night-950"
                  : "border border-gold-500/25 text-gold-200/60 hover:border-gold-500/60"}`}>
              {s.i} {s.t}
            </button>
          </li>
        ))}
      </ol>

      <AnimatePresence mode="wait">
        <motion.div key={step}
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.25 }}
          className="glass gold-frame space-y-7 p-7">

          {/* ═══ 0: البيانات الأساسية ═══ */}
          {step === 0 && (
            <FormSection title="هوية الشهيد" icon="👤">
              <div className="flex flex-wrap gap-8">
                <ImageUploader
                  label="الصورة الرئيسية"
                  value={f.main_image ? { url: f.main_image, fileId: f.main_image_file_id } : null}
                  onChange={(v) => {
                    set("main_image", v?.url ?? null);
                    set("main_image_file_id", v?.fileId ?? null);
                  }}
                />

                <div className="grid min-w-[280px] flex-1 gap-4">
                  <TextField label="الاسم الثلاثي" required value={f.full_name}
                    onChange={(v) => set("full_name", v)} placeholder="محمد أحمد علي" max={120} />
                  <TextField label="الكنية / الاسم الجهادي" value={f.nickname}
                    onChange={(v) => set("nickname", v)} placeholder="أبو ..." max={80} />
                  <AutocompleteField table="families" label="اللقب / القبيلة"
                    placeholder="اكتب للبحث أو الإضافة..."
                    value={f.family_name ?? ""} onChange={(v) => set("family_name", v)} />
                </div>
              </div>

              <Divider />

              <FieldGrid cols={3}>
                <TextField label="تاريخ الميلاد" type="date" value={f.birth_date}
                  onChange={(v) => set("birth_date", v)} />
                <TextField label="تاريخ الاستشهاد" type="date" required value={f.death_date}
                  onChange={(v) => set("death_date", v)} />
                <TextField label="التاريخ الهجري" value={f.death_date_hijri}
                  onChange={(v) => set("death_date_hijri", v)} placeholder="١٤٤٥/٠٣/١٢" />
              </FieldGrid>

              <FieldGrid cols={4}>
                <SelectField label="الحالة الاجتماعية" value={f.marital_status}
                  onChange={(v) => set("marital_status", v)}
                  options={[
                    { v: "أعزب", l: "أعزب" }, { v: "متزوج", l: "متزوج" },
                    { v: "مطلّق", l: "مطلّق" }, { v: "أرمل", l: "أرمل" },
                  ]} />
                <TextField label="عدد الأبناء" type="number" value={f.children_count}
                  onChange={(v) => set("children_count", v)} />
                <TextField label="المستوى التعليمي" value={f.education_level}
                  onChange={(v) => set("education_level", v)} placeholder="ثانوية / جامعي" />
                <TextField label="المهنة" value={f.occupation}
                  onChange={(v) => set("occupation", v)} placeholder="مزارع / طالب" />
              </FieldGrid>
            </FormSection>
          )}

          {/* ═══ 1: الجغرافيا ═══ */}
          {step === 1 && (
            <>
              <FormSection title="مكان الميلاد" icon="📍"
                description="يُشتق منه التوزيع الجغرافي في صفحة الإحصاءات تلقائياً.">
                <GeoSelect value={f.sub_district_id ?? null}
                  onChange={(v) => set("sub_district_id", v)} />
                <TextField label="القرية / الحارة" value={f.birth_village}
                  onChange={(v) => set("birth_village", v)} placeholder="قرية ..." />
              </FormSection>

              <Divider />

              <FormSection title="مكان الاستشهاد" icon="⚔️">
                <FieldGrid cols={2}>
                  <TextField label="محافظة الاستشهاد" value={f.death_governorate}
                    onChange={(v) => set("death_governorate", v)} />
                  <TextField label="مديرية الاستشهاد" value={f.death_district}
                    onChange={(v) => set("death_district", v)} />
                  <AutocompleteField table="fronts" label="الجبهة"
                    value={f.front ?? ""} onChange={(v) => set("front", v)} />
                  <TextField label="الموقع" value={f.site}
                    onChange={(v) => set("site", v)} placeholder="جبل ... / معسكر ..." />
                  <AutocompleteField table="military_units" label="الوحدة العسكرية"
                    value={f.military_unit ?? ""} onChange={(v) => set("military_unit", v)} />
                  <TextField label="الرتبة" value={f.military_rank}
                    onChange={(v) => set("military_rank", v)} placeholder="رقيب أول" />
                </FieldGrid>
              </FormSection>
            </>
          )}

          {/* ═══ 2: السيرة ═══ */}
          {step === 2 && (
            <FormSection title="السيرة الذاتية" icon="📖"
              description="الأقسام الفارغة لا تظهر في صفحة الشهيد إطلاقاً.">
              <AreaField label="نبذة موجزة (تظهر في المقدمة و SEO)" value={f.biography}
                onChange={(v) => set("biography", v)} rows={4} max={600}
                hint="سطران أو ثلاثة — تُستخدم في وصف الصفحة وبطاقات المشاركة" />
              <Divider />
              <AreaField label="🌱 النشأة" value={f.bio_upbringing} onChange={(v) => set("bio_upbringing", v)} />
              <AreaField label="📚 التعليم" value={f.bio_education} onChange={(v) => set("bio_education", v)} />
              <AreaField label="🏡 الحياة الشخصية" value={f.bio_personal} onChange={(v) => set("bio_personal", v)} />
              <AreaField label="🎖️ المسيرة العسكرية" value={f.bio_military} onChange={(v) => set("bio_military", v)} />
              <AreaField label="🕊️ قصة الاستشهاد" value={f.bio_martyrdom} onChange={(v) => set("bio_martyrdom", v)} rows={7} />
              <Divider />
              <AreaField label="✍️ الوصية / الكلمات الأخيرة" value={f.last_words}
                onChange={(v) => set("last_words", v)} rows={3} max={500}
                hint="تُعرض في إطار مميّز أسفل السيرة" />
            </FormSection>
          )}

          {/* ═══ 3: الوسائط ═══ */}
          {step === 3 && (
            f.id ? <GalleryManager martyrId={f.id} /> : (
              <div className="py-14 text-center">
                <p className="text-3xl opacity-50">🖼️</p>
                <p className="mt-4 text-sm text-gold-200/50">
                  احفظ البيانات الأساسية أولاً لتفعيل ألبوم الوسائط.
                </p>
                <button onClick={() => save()}
                  className="mt-5 rounded-full bg-gold-500 px-7 py-2.5 text-sm font-bold text-night-950">
                  💾 حفظ الآن
                </button>
              </div>
            )
          )}

          {/* ═══ 4: النشر ═══ */}
          {step === 4 && (
            <FormSection title="المراجعة والنشر" icon="✅">
              <FieldGrid cols={2}>
                <TextField label="المرجع الرسمي المعتمد" required value={f.source_ref}
                  onChange={(v) => set("source_ref", v)}
                  placeholder="رقم القرار / السجل" hint="إلزامي — يضمن موثوقية البيانات" />
                <SelectField label="حالة النشر" value={f.status}
                  onChange={(v) => set("status", v)} placeholder=""
                  options={[
                    { v: "draft", l: "مسودة" }, { v: "review", l: "قيد المراجعة" },
                    { v: "published", l: "منشور" }, { v: "archived", l: "مؤرشف" },
                  ]} />
              </FieldGrid>

              <CheckField label="⭐ إبراز في الصفحة الرئيسية" value={f.is_featured}
                onChange={(v) => set("is_featured", v)} />

              <div className="rounded-2xl border border-gold-500/20 p-5">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-xs font-bold text-gold-300">قائمة التحقق قبل النشر</p>
                  <span className={`text-[10px] tabular-nums
                    ${ready ? "text-emerald-400" : "text-flame-300"}`}>
                    {checklist.filter((c) => c.ok).length} / {checklist.length}
                  </span>
                </div>
                <ul className="space-y-2 text-xs">
                  {checklist.map((c) => (
                    <li key={c.l} className={c.ok ? "text-emerald-400" : "text-flame-300/80"}>
                      {c.ok ? "✔️" : "○"} {c.l}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-3">
                <button onClick={() => save("published")} disabled={saving || !ready}
                  className="rounded-full bg-gradient-to-l from-gold-600 to-gold-400 px-8 py-3
                             text-sm font-bold text-night-950 transition hover:brightness-110
                             disabled:cursor-not-allowed disabled:opacity-40">
                  🚀 نشر الصفحة
                </button>
                <button onClick={() => save("draft")} disabled={saving}
                  className="rounded-full border border-gold-500/40 px-8 py-3 text-sm text-gold-300
                             hover:bg-gold-500/12">
                  حفظ كمسودة
                </button>
                {f.slug && f.status === "published" && (
                  <a href={`/card/${f.slug}`} target="_blank"
                    className="rounded-full border border-emerald-500/40 px-8 py-3 text-sm
                               text-emerald-400 hover:bg-emerald-500/15">
                    🏅 استوديو البطاقات
                  </a>
                )}
              </div>
            </FormSection>
          )}

          {/* ═══ التنقل ═══ */}
          <div className="flex items-center justify-between border-t border-gold-500/15 pt-5">
            <button onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}
              className="text-xs text-gold-200/60 disabled:opacity-30">‹ السابق</button>
            <span className="text-[10px] text-gold-200/30 tabular-nums">
              {step + 1} / {STEPS.length}
            </span>
            <button onClick={() => setStep((s) => Math.min(4, s + 1))} disabled={step === 4}
              className="text-xs text-gold-300 disabled:opacity-30">التالي ›</button>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* ═══ التنبيه ═══ */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className={`fixed bottom-6 left-6 z-50 rounded-xl border px-6 py-3.5 text-sm shadow-2xl
              ${toast.ok
                ? "border-emerald-500/40 bg-night-900 text-emerald-400"
                : "border-red-500/40 bg-night-900 text-red-400"}`}>
            {toast.t}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
