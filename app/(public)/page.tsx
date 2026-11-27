// app/(public)/page.tsx
import Link from "next/link";
import Image from "next/image";
import { sbServer } from "@/lib/supabase/server";
import { ik } from "@/lib/imagekit";
import MartyrOfTheDay from "@/components/home/MartyrOfTheDay";
import OnThisDay from "@/components/home/OnThisDay";
import StatCard from "@/components/stats/StatCard";

export const revalidate = 3600;   // يتجدد كل ساعة

export default async function Home() {
  const sb = await sbServer();

  const [{ data: daily }, { data: today }, { data: s }, { data: latest }] = await Promise.all([
    sb.rpc("martyr_of_the_day"),
    sb.rpc("on_this_day"),
    sb.rpc("stats_overview"),
    sb.from("martyrs")
      .select("id,slug,full_name,family_name,main_image,birth_governorate,candles_count")
      .eq("status", "published").order("created_at", { ascending: false }).limit(12),
  ]);

  const hero = [
    { label: "شهيداً موثّقاً", value: s?.total ?? 0,        icon: "🕊️", accent: "gold" as const },
    { label: "محافظة",         value: s?.governorates ?? 0, icon: "🗺️", accent: "emerald" as const },
    { label: "لقباً وقبيلة",   value: s?.families ?? 0,     icon: "👥", accent: "gold" as const },
    { label: "شمعة أُنيرت",    value: s?.candles ?? 0,      icon: "🕯️", accent: "flame" as const },
  ];

  return (
    <main>
      {/* ✨ البطل */}
      <section className="relative overflow-hidden px-5 py-24 text-center md:py-32">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute left-1/2 top-0 h-[420px] w-[820px] -translate-x-1/2
                          rounded-full bg-gold-500/10 blur-[130px]" />
        </div>

        <p className="mb-5 inline-block rounded-full border border-gold-500/35 bg-gold-500/10
                      px-5 py-1.5 text-[11px] tracking-[.25em] text-gold-300">
          م ن ص ة &nbsp;ت و ث ي ق&nbsp; ر س م ي ة
        </p>

        <h1 className="font-display text-6xl leading-[1.15] text-gold-200 md:text-8xl">
          خالِدون
        </h1>

        <p className="mx-auto mt-6 max-w-3xl font-display text-lg leading-[2.2] text-emerald-400/90 md:text-2xl">
          ﴿ وَلَا تَحْسَبَنَّ الَّذِينَ قُتِلُوا فِي سَبِيلِ اللَّهِ أَمْوَاتًا
          بَلْ أَحْيَاءٌ عِندَ رَبِّهِمْ يُرْزَقُونَ ﴾
        </p>

        <p className="mx-auto mt-6 max-w-2xl text-sm leading-loose text-gold-200/60">
          سِجلٌّ رقميٌّ يحفظ أسماءهم ووجوههم وقصصهم، ويربط كلَّ شهيدٍ بمسقط رأسه
          وجبهته وموقع استشهاده — لتبقى ذاكرتنا حيّةً كما بقوا.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link href="/martyrs"
            className="rounded-full bg-gradient-to-l from-gold-600 to-gold-400 px-9 py-3.5
                       text-sm font-bold text-night-950 transition hover:brightness-110">
            تصفّح جدارية الشهداء
          </Link>
          <Link href="/stats"
            className="rounded-full border border-gold-500/40 px-9 py-3.5 text-sm
                       font-semibold text-gold-300 transition hover:bg-gold-500/12">
            أرقامٌ من نور
          </Link>
        </div>

        <div className="mx-auto mt-16 grid max-w-4xl grid-cols-2 gap-4 md:grid-cols-4">
          {hero.map(c => <StatCard key={c.label} {...c} />)}
        </div>
      </section>

      <MartyrOfTheDay m={daily?.[0]} />
      <OnThisDay rows={(today ?? []).map(r => ({ ...r, main_image: r.main_image ?? "" }))} />

      {/* 🆕 أحدث ما وُثّق */}
      <section className="mx-auto max-w-7xl px-5 py-14">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="font-display text-3xl text-gold-300">أحدث ما وُثّق</h2>
          <Link href="/martyrs" className="text-xs text-gold-500 hover:text-gold-300">
            عرض الجميع ←
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {(latest ?? []).map(m => (
            <Link key={m.id} href={`/martyrs/${m.slug}`}
              className="group relative block aspect-[3/4] overflow-hidden rounded-2xl
                         border border-gold-500/15 transition hover:border-gold-500/60
                         hover:shadow-[0_0_30px_-8px_rgba(201,162,39,.55)]">
              <Image src={ik(m.main_image, { w: 380, h: 500 })} alt={m.full_name} fill
                     sizes="(max-width:640px) 50vw, 16vw"
                     className="object-cover grayscale-[35%] transition duration-700
                                group-hover:scale-108 group-hover:grayscale-0" />
              <div className="absolute inset-0 bg-gradient-to-t from-night-950 via-night-950/30 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-3">
                <p className="line-clamp-2 text-[13px] font-bold leading-snug text-gold-200">
                  {m.full_name}
                </p>
                <p className="mt-0.5 text-[10px] text-gold-500/85">{m.birth_governorate}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 🤝 دعوة للمساهمة */}
      <section className="mx-auto max-w-4xl px-5 pb-24">
        <div className="glass gold-frame p-10 text-center">
          <p className="text-3xl">🤝</p>
          <h3 className="mt-3 font-display text-2xl text-gold-300">
            هل تعرف شهيداً لم يُوثَّق بعد؟
          </h3>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-loose text-gold-200/60">
            ساهم في حفظ ذاكرة الوطن. تُراجَع كل مساهمة وتُعتمد من الجهة الرسمية قبل نشرها.
          </p>
          <Link href="/contribute"
            className="mt-6 inline-block rounded-full border border-emerald-500/45 bg-emerald-500/12
                       px-8 py-3 text-sm font-bold text-emerald-400 transition hover:bg-emerald-500/22">
            أرسل بيانات شهيد
          </Link>
        </div>
      </section>
    </main>
  );
}
