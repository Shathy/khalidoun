// app/(public)/martyrs/[slug]/not-found.tsx
import Link from "next/link";

export default function MartyrNotFound() {
  return (
    <main className="grid min-h-[70dvh] place-items-center px-5 text-center">
      <div className="max-w-md">
        <p className="text-6xl opacity-40">🕊️</p>
        <h1 className="mt-6 font-display text-3xl text-gold-300">
          لم نعثر على صفحة هذا الشهيد
        </h1>
        <p className="mt-4 text-sm leading-loose text-gold-200/55">
          ربما لم تُنشر سيرته بعد، أو تغيّر الرابط.
          إن كنت تعرف عنه شيئاً فساهم في توثيقه.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/martyrs"
            className="rounded-full bg-gradient-to-l from-gold-600 to-gold-400 px-7 py-3
                       text-sm font-bold text-night-950">
            تصفّح الجدارية
          </Link>
          <Link href="/contribute"
            className="rounded-full border border-emerald-500/40 px-7 py-3 text-sm text-emerald-400">
            ساهم بالتوثيق
          </Link>
        </div>
      </div>
    </main>
  );
}
