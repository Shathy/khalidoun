// components/martyr/BioAccordion.tsx
"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const SECTIONS = [
  { key: "bio_upbringing", title: "النشأة",           icon: "🌱" },
  { key: "bio_education",  title: "التعليم",           icon: "📚" },
  { key: "bio_personal",   title: "الحياة الشخصية",    icon: "🏡" },
  { key: "bio_military",   title: "المسيرة العسكرية",  icon: "🎖️" },
  { key: "bio_martyrdom",  title: "قصة الاستشهاد",     icon: "🕊️" },
] as const;

export default function BioAccordion({ martyr }: { martyr: Record<string, any> }) {
  const items = SECTIONS.filter(s => martyr[s.key]?.trim());
  const [open, setOpen] = useState<string | null>(items[0]?.key ?? null);
  if (!items.length) return null;

  return (
    <section className="space-y-3">
      <h2 className="font-display text-2xl text-gold-300">السيرة الذاتية</h2>

      {items.map((s, i) => {
        const isOpen = open === s.key;
        return (
          <div key={s.key} className={`glass overflow-hidden transition-all
                                      ${isOpen ? "gold-frame" : ""}`}>
            <button
              onClick={() => setOpen(isOpen ? null : s.key)}
              aria-expanded={isOpen}
              className="flex w-full items-center gap-4 px-5 py-4 text-right"
            >
              <span className="text-xl">{s.icon}</span>
              <span className="flex-1 font-semibold text-gold-200">{s.title}</span>
              <span className="text-xs text-gold-500/60 tabular-nums">
                {String(i + 1).padStart(2, "٠")}
              </span>
              <motion.svg
                animate={{ rotate: isOpen ? 180 : 0 }} width="18" height="18"
                viewBox="0 0 24 24" fill="none" stroke="currentColor"
                className="text-gold-500"><path d="m6 9 6 6 6-6" strokeWidth="2" /></motion.svg>
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: .32, ease: [.22, 1, .36, 1] }}
                >
                  <div className="border-t border-gold-500/15 px-5 py-5">
                    <p className="whitespace-pre-line text-[15px] leading-[2.1] text-gold-200/85">
                      {martyr[s.key]}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}

      {martyr.last_words && (
        <blockquote className="glass gold-frame mt-6 p-6 text-center">
          <p className="font-display text-xl leading-[2] text-gold-300">
            ❝ {martyr.last_words} ❞
          </p>
          <footer className="mt-3 text-xs text-gold-200/50">من وصيته الأخيرة</footer>
        </blockquote>
      )}
    </section>
  );
}
