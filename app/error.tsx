// app/error.tsx
"use client";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="grid min-h-[70dvh] place-items-center px-5 text-center">
      <div>
        <p className="text-5xl">⚠️</p>
        <h1 className="mt-4 font-display text-2xl text-gold-300">حدث خطأ غير متوقع</h1>
        <p className="mt-2 text-sm text-gold-200/50">نعتذر — حاول تحديث الصفحة.</p>
        <button onClick={reset}
          className="mt-7 rounded-full border border-gold-500/40 px-7 py-3 text-sm text-gold-300
                     hover:bg-gold-500/12">إعادة المحاولة</button>
      </div>
    </main>
  );
}
