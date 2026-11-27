// components/layout/Footer.tsx
import Link from "next/link";

export default function Footer() {
  const cols = [
    { t: "المنصة", links: [
      { h: "/martyrs", l: "جدارية الشهداء" },
      { h: "/stats", l: "أرقامٌ من نور" },
      { h: "/search", l: "البحث الشامل" },
    ]},
    { t: "المشاركة", links: [
      { h: "/contribute", l: "ساهم بالتوثيق" },
      { h: "/about", l: "عن المشروع" },
      { h: "/privacy", l: "سياسة الخصوصية" },
    ]},
  ];

  return (
    <footer className="mt-20 border-t border-gold-500/15 bg-night-900/40">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-[1.6fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-xl
                             bg-gradient-to-br from-gold-500 to-gold-600 text-night-950">🕊️</span>
            <span className="font-display text-2xl text-gold-300">خالِدون</span>
          </div>
          <p className="mt-4 max-w-sm text-xs leading-loose text-gold-200/50">
            منصة توثيقية رسمية تحفظ سير الشهداء وصورهم، وتربط كلَّ اسمٍ بمسقط رأسه
            وجبهته وموقع استشهاده. جميع البيانات معتمدة من الجهة الرسمية.
          </p>
          <p className="mt-5 font-display text-sm leading-loose text-emerald-400/80">
            ﴿ بَلْ أَحْيَاءٌ عِندَ رَبِّهِمْ يُرْزَقُونَ ﴾
          </p>
        </div>

        {cols.map(c => (
          <div key={c.t}>
            <p className="mb-4 text-sm font-bold text-gold-300">{c.t}</p>
            <ul className="space-y-2.5">
              {c.links.map(l => (
                <li key={l.h}>
                  <Link href={l.h} className="text-xs text-gold-200/55 hover:text-gold-300">
                    {l.l}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-gold-500/10 px-5 py-5">
        <p className="mx-auto max-w-7xl text-center text-[11px] text-gold-200/35">
          © {new Date().getFullYear()} منصة خالِدون — كل الحقوق محفوظة ·
          صُنعت لتبقى ذاكرتهم حيّة
        </p>
      </div>
    </footer>
  );
}
