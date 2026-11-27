// app/(public)/contribute/page.tsx
import type { Metadata } from "next";
import ContributeForm from "./ContributeForm";

export const metadata: Metadata = {
  title: "ساهم بالتوثيق",
  description: "أرسل بيانات شهيدٍ لم يُوثَّق بعد — تُراجَع كل مساهمة وتُعتمد رسمياً قبل النشر.",
};

export default function Page() {
  const steps = [
    { i: "📝", t: "أرسل البيانات", d: "املأ ما تعرفه — الاسم كاملاً على الأقل" },
    { i: "🔎", t: "المراجعة", d: "يتحقق الفريق من المصدر الرسمي المعتمد" },
    { i: "🕊️", t: "النشر", d: "تُنشأ صفحة دائمة للشهيد وتُخلَّد ذكراه" },
  ];

  return (
    <main className="mx-auto max-w-4xl px-5 py-14">
      <header className="text-center">
        <h1 className="font-display text-4xl text-gold-300">🤝 ساهم بالتوثيق</h1>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-loose text-gold-200/55">
          ذاكرة الوطن أمانة نحملها معاً. إن كنت تعرف شهيداً لم تُوثَّق سيرته،
          فأرسل ما لديك — ولو كان اسماً وصورة.
        </p>
      </header>

      <div className="my-10 grid gap-4 md:grid-cols-3">
        {steps.map((s, i) => (
          <div key={s.t} className="glass p-6 text-center">
            <p className="text-3xl">{s.i}</p>
            <p className="mt-3 text-sm font-bold text-gold-300">
              <span className="ml-1.5 text-gold-500/50">{i + 1}.</span>{s.t}
            </p>
            <p className="mt-2 text-[11px] leading-relaxed text-gold-200/45">{s.d}</p>
          </div>
        ))}
      </div>

      <ContributeForm />
    </main>
  );
}
