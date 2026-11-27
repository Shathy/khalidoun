// components/home/MartyrOfTheDay.tsx
"use client";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ik } from "@/lib/imagekit";

const ar = (d?: string | null) =>
  d ? new Date(d).toLocaleDateString("ar-EG-u-nu-arab",
      { year: "numeric", month: "long", day: "numeric" }) : "—";

export default function MartyrOfTheDay({ m }: { m: any }) {
  if (!m) return null;

  const facts = [
    { l: "مكان الميلاد", v: [m.birth_sub_district, m.birth_governorate].filter(Boolean).join(" – ") },
    { l: "الجبهة", v: m.front },
    { l: "الوحدة", v: m.military_unit },
    { l: "تاريخ الاستشهاد", v: ar(m.death_date) },
  ].filter(f => f.v);

  return (
    <section className="relative overflow-hidden">
      {/* خلفية ضبابية من صورته */}
      <div className="absolute inset-0 -z-10">
        <Image src={ik(m.main_image, { w: 1400, blur: 70 })} alt="" fill
               className="scale-110 object-cover opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-l from-night-950 via-night-950/80 to-night-950/40" />
      </div>

      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 md:grid-cols-[300px_1fr]">
        {/* الصورة */}
        <motion.div
          initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: .8, ease: [.22, 1, .36, 1] }}
          className="mx-auto w-full max-w-[280px]">
          <Link href={`/martyrs/${m.slug}`}
            className="gold-frame group relative block aspect-[3/4] overflow-hidden rounded-3xl
                       shadow-[0_0_70px_-18px_rgba(201,162,39,.6)]">
            <Image src={ik(m.main_image, { w: 640 })} alt={m.full_name} fill priority
                   sizes="280px" className="object-cover transition duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-night-950/70 to-transparent" />

            {/* شارة دوّارة */}
            <span className="absolute right-3 top-3 rounded-full border border-gold-400/50
                             bg-night-950/80 px-3 py-1 text-[10px] font-bold text-gold-300
                             backdrop-blur">
              🌟 شهيد اليوم
            </span>
          </Link>
        </motion.div>

        {/* النص */}
        <motion.div
          initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }}
          transition={{ duration: .8, delay: .15 }}
          className="space-y-5 text-center md:text-right">

          <p className="text-xs tracking-[.3em] text-gold-500">
            {new Date().toLocaleDateString("ar-EG-u-nu-arab",
              { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>

          <h2 className="font-display text-4xl leading-tight text-gold-200 md:text-5xl">
            {m.full_name}
            {m.family_name && <span className="text-gold-500"> {m.family_name}</span>}
          </h2>

          {m.biography && (
            <p className="mx-auto max-w-2xl line-clamp-4 text-[15px] leading-[2.1]
                          text-gold-200/70 md:mx-0">
              {m.biography}
            </p>
          )}

          <dl className="grid grid-cols-2 gap-4 pt-2 text-right md:max-w-xl">
            {facts.map(f => (
              <div key={f.l} className="border-r-2 border-gold-500/25 pr-3">
                <dt className="text-[11px] text-gold-200/45">{f.l}</dt>
                <dd className="mt-0.5 text-sm font-semibold text-gold-200">{f.v}</dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-3 md:justify-start">
            <Link href={`/martyrs/${m.slug}`}
              className="rounded-full bg-gradient-to-l from-gold-600 to-gold-400 px-8 py-3
                         text-sm font-bold text-night-950 transition hover:brightness-110">
              اقرأ سيرته كاملة ←
            </Link>
            <span className="rounded-full border border-flame-500/30 bg-flame-500/10 px-5 py-3
                             text-xs text-flame-300 tabular-nums">
              🕯️ {(m.candles_count ?? 0).toLocaleString("ar-EG")} شمعة
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
