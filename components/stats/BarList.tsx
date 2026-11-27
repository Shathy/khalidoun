"use client";
import { motion } from "framer-motion";
import Link from "next/link";

type Row = { name: string; value: number };

export default function BarList({
  title,
  rows,
  baseUrl,
  queryParam,
  max = 12,
  accent = "gold",
}: {
  title: string;
  rows: Row[];
  baseUrl?: string;
  queryParam?: string; // 👈 إضافة دعم لـ queryParam
  max?: number;
  accent?: "gold" | "emerald";
}) {
  const data = (rows ?? []).slice(0, max);
  const top = Math.max(...data.map((r) => r.value), 1);
  const total = (rows ?? []).reduce((s, r) => s + r.value, 0);

  const bar =
    accent === "gold"
      ? "from-gold-600 via-gold-500 to-gold-300"
      : "from-emerald-700 via-emerald-500 to-emerald-400";

  return (
    <div className="glass p-6">
      <div className="mb-5 flex items-baseline justify-between">
        <h3 className="font-display text-xl text-gold-300">{title}</h3>
        <span className="text-[11px] text-gold-200/40 tabular-nums">
          الإجمالي {total.toLocaleString("ar-EG")}
        </span>
      </div>

      <ul className="space-y-3.5">
        {data.map((r, i) => {
          const pct = (r.value / top) * 100;
          const share = total ? ((r.value / total) * 100).toFixed(1) : "0";

          // تركيب الرابط بناءً على المتغيرات الممررة
          let targetHref: string | null = null;
          if (queryParam) {
            targetHref = `/martyrs?${queryParam}=${encodeURIComponent(r.name)}`;
          } else if (baseUrl) {
            targetHref = `${baseUrl}/${encodeURIComponent(r.name)}`;
          }

          const Inner = (
            <>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-semibold text-gold-200/90">
                  <span className="ml-2 text-gold-500/50 tabular-nums">
                    {(i + 1).toLocaleString("ar-EG")}.
                  </span>
                  {r.name}
                </span>
                <span className="tabular-nums text-gold-200/55">
                  {r.value.toLocaleString("ar-EG")}
                  <span className="mr-1.5 text-gold-500/50">({share}٪)</span>
                </span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-night-850">
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: `${pct}%` }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.9,
                    delay: i * 0.05,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={`h-full rounded-full bg-gradient-to-l ${bar}
                              shadow-[0_0_14px_-2px_rgba(201,162,39,.6)]`}
                />
              </div>
            </>
          );

          return (
            <li key={r.name}>
              {targetHref ? (
                <Link
                  href={targetHref}
                  className="block rounded-lg p-1 -m-1 transition hover:bg-gold-500/5"
                >
                  {Inner}
                </Link>
              ) : (
                <div>{Inner}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
