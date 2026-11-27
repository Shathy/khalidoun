// components/martyr/CandleButton.tsx
"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function CandleButton({ martyrId, initial }: { martyrId: number; initial: number }) {
  const [count, setCount] = useState(initial);
  const [lit, setLit] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function light() {
    if (busy || lit) return;
    setBusy(true);
    const r = await fetch("/api/candle", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ martyrId }),
    }).then(r => r.json());

    if (r.ok) {
      setCount(r.count); setLit(true);
      setMsg("أُضيئت شمعتك. رحمه الله وأسكنه فسيح جناته.");
    } else {
      setCount(r.count ?? count);
      setMsg(r.reason === "already_today"
        ? "لقد أضأت له شمعة اليوم — عد غداً 🌙"
        : "تمهّل قليلاً من فضلك.");
    }
    setBusy(false);
    setTimeout(() => setMsg(null), 4200);
  }

  return (
    <div className="glass gold-frame p-7 text-center">
      <button
        onClick={light}
        disabled={busy}
        aria-label="أضئ شمعة لهذا الشهيد"
        className="group relative mx-auto flex h-32 w-24 flex-col items-center justify-end
                   transition-transform active:scale-95 disabled:opacity-60"
      >
        {/* الهالة */}
        <AnimatePresence>
          {lit && (
            <motion.span
              initial={{ opacity: 0, scale: .4 }}
              animate={{ opacity: .55, scale: 1 }}
              className="pointer-events-none absolute -top-3 h-28 w-28 rounded-full
                         bg-flame-300 blur-3xl"
            />
          )}
        </AnimatePresence>

        {/* اللهب */}
        <span
          className={`relative z-10 mb-1 h-9 w-5 rounded-full transition-all duration-500
            ${lit
              ? "flame bg-gradient-to-t from-flame-500 via-flame-300 to-white shadow-[0_0_28px_8px_rgba(255,190,90,.65)]"
              : "bg-night-700 group-hover:bg-night-800"}`}
          style={{ borderRadius: "50% 50% 50% 50% / 68% 68% 32% 32%" }}
        />

        {/* جسم الشمعة */}
        <span className="relative z-10 h-16 w-9 rounded-t-md bg-gradient-to-b
                         from-gold-200 via-gold-300 to-gold-600 shadow-inner" />
        <span className="h-2 w-14 rounded-full bg-night-800" />
      </button>

      <p className="mt-5 font-display text-3xl text-gold-300 tabular-nums">
        {count.toLocaleString("ar-EG")}
      </p>
      <p className="text-sm text-gold-200/60">شمعة أُنيرت لذكراه</p>

      {!lit && (
        <button onClick={light}
          className="mt-4 rounded-full border border-gold-500/40 bg-gold-500/10 px-6 py-2
                     text-sm font-semibold text-gold-300 transition hover:bg-gold-500/20">
          أَضِئ شمعة
        </button>
      )}

      <AnimatePresence>
        {msg && (
          <motion.p
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="mt-4 text-xs leading-relaxed text-emerald-400">{msg}</motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
