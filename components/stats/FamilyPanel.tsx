// components/stats/FamilyPanel.tsx
"use client";
import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/lib/supabase/client";
import { ik } from "@/lib/imagekit";
import BarList from "./BarList";

type NV = { name: string | number; value: number };
type Profile = {
  name: string;
  total: number;
  geo: NV[] | null;
  years: NV[] | null;
  fronts: NV[] | null;
  units: NV[] | null;
  martyrs: {
    id: number; slug: string; full_name: string;
    main_image: string | null; death_date: string | null;
  }[] | null;
};

export default function FamilyPanel({
  name, onClose,
}: { name: string; onClose: () => void }) {
  const [d, setD] = useState<Profile | null>(null);
  const [failed, setFailed] = useState(false);

  const close = useCallback(() => onClose(), [onClose]);

  useEffect(() => {
    let alive = true;

    supabase()
      .rpc("family_profile", { p_name: name })
      .then(({ data, error }) => {
        if (!alive) return;
        if (error || !data) setFailed(true);
        else setD(data as Profile);
      });

    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);

    return () => {
      alive = false;
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [name, close]);

  const years = (d?.years ?? []).map((y) => Number(y.name)).filter(Boolean);
  const span = years.length ? `${Math.min(...years)} – ${Math.max(...years)}` : null;
  const topGov = d?.geo?.[0]?.name;

  return (
    <AnimatePresence>
      <motion.div
        key="backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={close}
        role="dialog"
        aria-modal="true"
        aria-label={`لوحة اللقب ${name}`}
        className="fixed inset-0 z-50 overflow-y-auto bg-night-950/92 p-4 backdrop-blur-xl md:p-8"
      >
        <motion.div
          onClick={(e) => e.stopPropagation()}
          initial={{ y: 40, opacity: 0, scale: 0.98 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 24, opacity: 0 }}
          transition={{ ease: [0.22, 1, 0.36, 1], duration: 0.35 }}
          className="glass gold-frame mx-auto max-w-5xl p-6 md:p-9"
        >
          {/* ═══ الترويسة ═══ */}
          <header className="mb-8 flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[11px] tracking-[.3em] text-gold-500">ل ق ب / ق ب ي ل ة</p>
              <h3 className="mt-2 font-display text-4xl leading-tight text-gold-300">{name}</h3>

              {d && (
                <>
                  <p className="mt-2 text-sm text-emerald-400">
                    قدّمت{" "}
                    <b className="tabular-nums">{d.total.toLocaleString("ar-EG")}</b> شهيداً
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2 text-[11px]">
                    {topGov && (
                      <span className="rounded-full border border-gold-500/25 px-3 py-1.5 text-gold-200/65">
                        📍 أكثرهم من {topGov}
                      </span>
                    )}
                    {span && (
                      <span className="rounded-full border border-gold-500/25 px-3 py-1.5 text-gold-200/65 tabular-nums">
                        🕊️ {span}
                      </span>
                    )}
                    {!!d.fronts?.length && (
                      <span className="rounded-full border border-gold-500/25 px-3 py-1.5 text-gold-200/65">
                        ⚔️ {d.fronts.length.toLocaleString("ar-EG")} جبهة
                      </span>
                    )}
                  </div>
                </>
              )}
            </div>

            <button
              onClick={close}
              aria-label="إغلاق"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full
                         border border-gold-500/30 text-gold-300 transition hover:bg-gold-500/15"
            >
              ✕
            </button>
          </header>

          {/* ═══ المحتوى ═══ */}
          {failed ? (
            <p className="py-16 text-center text-sm text-gold-200/45">
              تعذّر تحميل بيانات هذا اللقب — حاول مجدداً.
            </p>
          ) : !d ? (
            <div className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-44 animate-pulse rounded-2xl bg-night-850" />
                ))}
              </div>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="aspect-[3/4] animate-pulse rounded-xl bg-night-850" />
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              {/* التحليلات */}
              <div className="grid gap-4 md:grid-cols-2">
{!!d.geo?.length && (
  <BarList
    title="التوزيع الجغرافي"
    rows={d.geo as any}
    max={8}
    baseUrl="/stats/geo"
  />
)}

                {!!d.fronts?.length && (
                  <BarList title="الجبهات" rows={d.fronts as any} max={8} accent="emerald" />
                )}
                {!!d.units?.length && (
                  <BarList title="الوحدات العسكرية" rows={d.units as any} max={8} accent="emerald" />
                )}
                {!!d.years?.length && (
                  <BarList
                    title="سنوات الاستشهاد"
                    rows={d.years.map((y) => ({ name: String(y.name), value: y.value }))}
                    max={8}
                  />
                )}
              </div>

              {/* الشهداء */}
              <section>
                <h4 className="mb-4 font-display text-xl text-gold-300">
                  شهداء {name}
                  <span className="mr-2 text-sm text-gold-200/40 tabular-nums">
                    ({(d.martyrs?.length ?? 0).toLocaleString("ar-EG")})
                  </span>
                </h4>

                {d.martyrs?.length ? (
                  <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
                    {d.martyrs.slice(0, 24).map((m) => (
                      <Link
                        key={m.id}
                        href={`/martyrs/${m.slug}`}
                        onClick={close}
                        className="group relative aspect-[3/4] overflow-hidden rounded-xl
                                   border border-gold-500/15 transition hover:border-gold-500/60"
                      >
                        <Image
                          src={ik(m.main_image, { w: 260, h: 340 })}
                          alt={m.full_name}
                          fill
                          sizes="(max-width:640px) 33vw, 16vw"
                          className="object-cover grayscale transition duration-500
                                     group-hover:scale-[1.06] group-hover:grayscale-0"
                        />
                        <span className="absolute inset-0 bg-gradient-to-t from-night-950 to-transparent" />
                        <span className="absolute inset-x-0 bottom-0 line-clamp-2 p-2
                                         text-[10px] font-bold leading-tight text-gold-200">
                          {m.full_name}
                        </span>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="py-8 text-center text-xs text-gold-200/35">
                    لا توجد سجلات منشورة بعد.
                  </p>
                )}

                {(d.martyrs?.length ?? 0) > 24 && (
                  <p className="mt-3 text-center text-[11px] text-gold-200/40">
                    وعرض {((d.martyrs!.length) - 24).toLocaleString("ar-EG")} آخرين في الصفحة الكاملة
                  </p>
                )}
              </section>

              {/* الانتقال للصفحة الكاملة */}
              <footer className="flex flex-wrap items-center justify-between gap-3
                                 border-t border-gold-500/15 pt-6">
                <p className="text-[11px] text-gold-200/40">
                  الصفحة الكاملة تحوي الرسوم البيانية وقائمة الشهداء كاملة.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link
                    href={`/stats/families/${encodeURIComponent(name)}`}
                    onClick={close}
                    className="rounded-full bg-gradient-to-l from-gold-600 to-gold-400 px-6 py-2.5
                               text-xs font-bold text-night-950 transition hover:brightness-110"
                  >
                    عرض الصفحة الكاملة ←
                  </Link>
                  <Link
                    href={`/martyrs?family=${encodeURIComponent(name)}`}
                    onClick={close}
                    className="rounded-full border border-gold-500/35 px-6 py-2.5
                               text-xs text-gold-300 transition hover:bg-gold-500/12"
                  >
                    تصفية الجدارية بهذا اللقب
                  </Link>
                </div>
              </footer>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
