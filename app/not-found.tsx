// app/not-found.tsx
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-[70dvh] place-items-center px-5 text-center">
      <div>
        <p className="font-display text-8xl text-gold-500/30">٤٠٤</p>
        <h1 className="mt-4 font-display text-3xl text-gold-300">لم نجد هذه الصفحة</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-loose text-gold-200/50">
          ربما تغيّر الرابط أو لم تُنشر الصفحة بعد. جرّب البحث في جدارية الشهداء.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/martyrs"
            className="rounded-full bg-gradient-to-l from-gold-600 to-gold-400 px-7 py-3
                       text-sm font-bold text-night-950">الجدارية</Link>
          <Link href="/"
            className="rounded-full border border-gold-500/40 px-7 py-3 text-sm text-gold-300">
            الرئيسية</Link>
        </div>
      </div>
    </main>
  );
}
