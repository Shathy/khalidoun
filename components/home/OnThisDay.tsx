// components/home/OnThisDay.tsx
"use client";
import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ik } from "@/lib/imagekit";

type Row = {
  id: number; slug: string; full_name: string; main_image: string;
  event_type: "استشهاد" | "ميلاد"; event_date: string; years_ago: number;
};

export default function OnThisDay({ rows }: { rows: Row[] }) {
  const scroller = useRef<HTMLDivElement>(null);
  const today = new Date().toLocaleDateString("ar-EG-u-nu-arab", { day: "numeric", month: "long" });

  const nudge = (dir: number) =>
    scroller.current?.scrollBy({ left: dir * 320, behavior: "smooth" });

  if (!rows?.length) {
    return (
      <section className="mx-auto max-w-6xl px-5 py-10">
        <div className="glass p-10 text-center">
          <p className="font-display text-xl text-gold-300">📅 في مثل هذا اليوم</p>
          <p className="mt-2 text-sm text-gold-200/45">
            لا توجد ذكرى مسجّلة في {today} — لكن ذكراهم في كل يوم.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-5 py-12">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl text-gold-300">📅 في مثل هذا اليوم</h2>
          <p className="mt-1.5 text-xs text-gold-200/50">
            {today} — <b className="text-gold-300 tabular-nums">
              {rows.length.toLocaleString("ar-EG")}</b> ذكرى خالدة
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => nudge(1)} aria-label="السابق"
            className="grid h-10 w-10 place-items-center rounded-full border border-gold-500/30
                       text-gold-300 transition hover:bg-gold-500/15">›</button>
          <button onClick={() => nudge(-1)} aria-label="التالي"
            className="grid h-10 w-10 place-items-center rounded-full border border-gold-500/30
                       text-gold-300 transition hover:bg-gold-500/15">‹</button>
        </div>
      </div>

      {/* الشريط الزمني */}
      <div className="relative">
        <span className="absolute inset-x-0 top-[86px] -z-10 h-px
                         bg-gradient-to-l from-transparent via-gold-500/30 to-transparent" />

        <div ref={scroller}
          className="flex gap-4 overflow-x-auto pb-4 [scrollbar-width:none]
                     [&::-webkit-scrollbar]:hidden">
          {rows.map((r, i) => {
            const isDeath = r.event_type === "استشهاد";
            return (
              <motion.div key={`${r.id}-${r.event_type}`}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * .05 }}
                className="shrink-0">
                <Link href={`/martyrs/${r.slug}`}
                  className="glass group block w-[220px] overflow-hidden p-3 transition
                             hover:border-gold-500/60
                             hover:shadow-[0_0_35px_-10px_rgba(201,162,39,.6)]">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-xl">
                    <Image src={ik(r.main_image, { w: 300, h: 380 })} alt={r.full_name} fill
                           sizes="220px"
                           className="object-cover grayscale-[40%] transition duration-700
                                      group-hover:scale-108 group-hover:grayscale-0" />
                    <div className="absolute inset-0 bg-gradient-to-t from-night-950/90 to-transparent" />

                    <span className={`absolute right-2 top-2 rounded-full px-2.5 py-1
                                      text-[10px] font-bold backdrop-blur
                      ${isDeath
                        ? "bg-flame-500/25 text-flame-300 border border-flame-500/40"
                        : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"}`}>
                      {isDeath ? "🕊️ ذكرى استشهاده" : "🌱 ذكرى ميلاده"}
                    </span>
                  </div>

                  <p className="mt-3 line-clamp-2 text-[13px] font-bold leading-snug text-gold-200">
                    {r.full_name}
                  </p>
                  <p className="mt-1 text-[11px] text-gold-500 tabular-nums">
                    قبل {r.years_ago.toLocaleString("ar-EG")} عاماً
                  </p>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
