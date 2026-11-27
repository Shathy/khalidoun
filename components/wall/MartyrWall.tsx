// components/wall/MartyrWall.tsx
"use client";
import { useState, useEffect, useCallback, useRef, useDeferredValue } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { supabase } from "@/lib/supabase/client";
import { ik } from "@/lib/imagekit";

type F = { q: string; gov: string | null; front: string | null; unit: string | null; year: number | null };
const PAGE = 24;

export default function MartyrWall({ facets }: { facets: any }) {
  const [f, setF] = useState<F>({ q: "", gov: null, front: null, unit: null, year: null });
  const dq = useDeferredValue(f.q);
  const [rows, setRows] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const sentinel = useRef<HTMLDivElement>(null);

  const fetchPage = useCallback(async (p: number, reset: boolean) => {
    setLoading(true);
    const { data } = await supabase().rpc("search_martyrs", {
      q: dq || null, p_gov: f.gov, p_front: f.front,
      p_unit: f.unit, p_family: null, p_year: f.year,
      p_limit: PAGE, p_offset: p * PAGE,
    });
    setRows(prev => reset ? (data ?? []) : [...prev, ...(data ?? [])]);
    setTotal(data?.[0]?.total ?? 0);
    setLoading(false);
  }, [dq, f.gov, f.front, f.unit, f.year]);

  useEffect(() => { setPage(0); fetchPage(0, true); }, [fetchPage]);

  useEffect(() => {
    const el = sentinel.current; if (!el) return;
    const io = new IntersectionObserver(e => {
      if (e[0].isIntersecting && !loading && rows.length < total) {
        const n = page + 1; setPage(n); fetchPage(n, false);
      }
    }, { rootMargin: "400px" });
    io.observe(el); return () => io.disconnect();
  }, [loading, rows.length, total, page, fetchPage]);

  const chip = (active: boolean) =>
    `whitespace-nowrap rounded-full border px-4 py-1.5 text-xs transition ${
      active ? "border-gold-500 bg-gold-500 font-bold text-night-950"
             : "border-gold-500/25 text-gold-200/70 hover:border-gold-500/60"}`;

  const groups = [
    { key: "gov" as const,   label: "المحافظة", opts: facets.govs },
    { key: "front" as const, label: "الجبهة",   opts: facets.fronts },
    { key: "unit" as const,  label: "الوحدة",   opts: facets.units },
    { key: "year" as const,  label: "السنة",    opts: facets.years },
  ];

  return (
    <div className="mx-auto max-w-7xl px-5 py-10">
      {/* 🔍 شريط البحث */}
      <div className="glass gold-frame sticky top-3 z-30 mb-8 space-y-4 p-5">
        <div className="relative">
          <input
            value={f.q} onChange={e => setF({ ...f, q: e.target.value })}
            placeholder="ابحث بالاسم، اللقب، العزلة، المديرية، الجبهة، الوحدة..."
            className="w-full rounded-2xl border border-gold-500/25 bg-night-900/70 py-4 pr-14 pl-4
                       text-[15px] outline-none transition focus:border-gold-500/70
                       focus:shadow-[0_0_0_4px_rgba(201,162,39,.12)]"
          />
          <span className="absolute right-5 top-1/2 -translate-y-1/2 text-gold-500">🔍</span>
        </div>

        {groups.map(g => (
          <div key={g.key} className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="shrink-0 text-[11px] text-gold-200/40">{g.label}</span>
            <button className={chip(!f[g.key])}
              onClick={() => setF({ ...f, [g.key]: null } as F)}>الكل</button>
            {g.opts?.slice(0, 14).map((o: any) => (
              <button key={o.name} className={chip(f[g.key] === o.name)}
                onClick={() => setF({ ...f, [g.key]: f[g.key] === o.name ? null : o.name } as F)}>
                {o.name} <span className="opacity-50 tabular-nums">{o.value}</span>
              </button>
            ))}
          </div>
        ))}

        <p className="text-xs text-gold-200/50">
          النتائج: <b className="text-gold-300 tabular-nums">{total.toLocaleString("ar-EG")}</b> شهيد
        </p>
      </div>

      {/* 🧱 الشبكة */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {rows.map((m, i) => (
          <motion.div key={m.id}
            initial={{ opacity: 0, scale: .94 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: (i % PAGE) * .022 }}>
            <Link href={`/martyrs/${m.slug}`}
              className="group relative block aspect-[3/4] overflow-hidden rounded-2xl
                         border border-gold-500/15 transition hover:border-gold-500/60
                         hover:shadow-[0_0_30px_-8px_rgba(201,162,39,.55)]">
              <Image src={ik(m.main_image, { w: 380, h: 500 })} alt={m.full_name} fill
                     sizes="(max-width:640px) 50vw, 16vw"
                     className="object-cover grayscale-[35%] transition duration-700
                                group-hover:scale-108 group-hover:grayscale-0" />
              <div className="absolute inset-0 bg-gradient-to-t from-night-950 via-night-950/35 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-3 text-right">
                <p className="line-clamp-2 text-[13px] font-bold leading-snug text-gold-200">
                  {m.full_name}
                </p>
                <p className="mt-0.5 text-[10px] text-gold-500/85">
                  {m.birth_governorate ?? m.front ?? ""}
                </p>
              </div>
              {m.candles_count > 0 && (
                <span className="absolute right-2 top-2 rounded-full bg-night-950/75 px-2 py-0.5
                                 text-[10px] text-flame-300 tabular-nums">
                  🕯️ {m.candles_count}
                </span>
              )}
            </Link>
          </motion.div>
        ))}

        {loading && Array.from({ length: 12 }).map((_, i) => (
          <div key={`s${i}`} className="aspect-[3/4] animate-pulse rounded-2xl bg-night-850" />
        ))}
      </div>

      {!loading && rows.length === 0 && (
        <p className="glass mt-10 p-14 text-center text-gold-200/50">
          لا توجد نتائج مطابقة — جرّب كلمة أخرى أو أزل بعض الفلاتر.
        </p>
      )}

      <div ref={sentinel} className="h-16" />
    </div>
  );
}
