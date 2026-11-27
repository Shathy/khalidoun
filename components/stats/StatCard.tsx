// components/stats/StatCard.tsx
"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";

export default function StatCard({
  label, value, icon, hint, accent = "gold",
}: {
  label: string; value: number; icon: string; hint?: string;
  accent?: "gold" | "emerald" | "flame";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const dur = 1400, t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min((t - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);          // easeOutCubic
      setN(Math.round(value * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value]);

  const ring = {
    gold: "from-gold-500/25 to-transparent text-gold-300",
    emerald: "from-emerald-500/25 to-transparent text-emerald-400",
    flame: "from-flame-500/25 to-transparent text-flame-300",
  }[accent];

  return (
    <motion.div ref={ref}
      initial={{ opacity: 0, y: 22 }} animate={inView ? { opacity: 1, y: 0 } : {}}
      className="glass gold-frame group relative overflow-hidden p-6 text-center">
      <div className={`pointer-events-none absolute -top-16 right-1/2 h-40 w-40 translate-x-1/2
                       rounded-full bg-gradient-to-b ${ring} blur-2xl opacity-60
                       transition group-hover:opacity-100`} />
      <span className="relative text-3xl">{icon}</span>
      <p className={`relative mt-3 font-display text-5xl tabular-nums ${ring.split(" ").pop()}`}>
        {n.toLocaleString("ar-EG")}
      </p>
      <p className="relative mt-2 text-sm font-semibold text-gold-200/85">{label}</p>
      {hint && <p className="relative mt-1 text-[11px] text-gold-200/40">{hint}</p>}
    </motion.div>
  );
}
