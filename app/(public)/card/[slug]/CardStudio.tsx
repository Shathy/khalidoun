// app/(public)/card/[slug]/CardStudio.tsx
"use client";
import { useRef, useState } from "react";
import { toPng } from "html-to-image";
import { motion } from "framer-motion";
import {
  MedalColor, MedalMono, SocialClassic, SocialCinema, SocialStory, type M,
} from "@/components/share/CardTemplates";

const DESIGNS = [
  { id: "medal",   name: "الوسام التذكاري",  hint: "A4 للطباعة · ملوّن", w: 794,  h: 1120, C: MedalColor },
  { id: "print",   name: "الوسام أبيض/أسود", hint: "A4 للطباعة · أحادي", w: 794,  h: 1120, C: MedalMono },
  { id: "classic", name: "كلاسيكي مربّع",     hint: "1080×1080 · فيسبوك", w: 1080, h: 1080, C: SocialClassic },
  { id: "cinema",  name: "بورتريه سينمائي",  hint: "1080×1350 · إنستغرام", w: 1080, h: 1350, C: SocialCinema },
  { id: "story",   name: "ستوري عمودي",       hint: "1080×1920 · واتساب",  w: 1080, h: 1920, C: SocialStory },
] as const;

export default function CardStudio({ m }: { m: M }) {
  const [active, setActive] = useState<string>("medal");
  const [busy, setBusy] = useState(false);
  const stage = useRef<HTMLDivElement>(null);

  const design = DESIGNS.find(d => d.id === active)!;
  const scale = Math.min(520 / design.w, 640 / design.h);

  async function download() {
    if (!stage.current) return;
    setBusy(true);
    try {
      const url = await toPng(stage.current, {
        pixelRatio: 2, cacheBust: true, backgroundColor: "#070B12",
        width: design.w, height: design.h,
        style: { transform: "none", margin: "0" },
      });
      const a = document.createElement("a");
      a.href = url;
      a.download = `خالدون-${m.full_name.replace(/\s+/g, "-")}-${design.id}.png`;
      a.click();
    } finally { setBusy(false); }
  }

  async function share() {
    if (!stage.current) return;
    setBusy(true);
    try {
      const url = await toPng(stage.current, { pixelRatio: 2, cacheBust: true });
      const blob = await (await fetch(url)).blob();
      const file = new File([blob], `${m.full_name}.png`, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `الشهيد ${m.full_name}`,
          text: `تعرّف على سيرة الشهيد ${m.full_name} على منصة خالدون`,
        });
      } else download();
    } finally { setBusy(false); }
  }

  return (
    <main className="mx-auto max-w-6xl px-5 py-12">
      <header className="mb-10 text-center">
        <h1 className="font-display text-4xl text-gold-300">🏅 استوديو التخليد</h1>
        <p className="mt-3 text-sm text-gold-200/55">
          اختر التصميم المناسب، ثم نزّله بجودة عالية أو شاركه مباشرة.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        {/* اختيار التصميم */}
        <aside className="space-y-3">
          {DESIGNS.map(d => (
            <button key={d.id} onClick={() => setActive(d.id)}
              className={`w-full rounded-2xl border p-4 text-right transition
                ${active === d.id
                  ? "border-gold-500 bg-gold-500/12 shadow-[0_0_25px_-10px_rgba(201,162,39,.7)]"
                  : "border-gold-500/18 hover:border-gold-500/45"}`}>
              <p className={`text-sm font-bold ${active === d.id ? "text-gold-300" : "text-gold-200/80"}`}>
                {d.name}
              </p>
              <p className="mt-1 text-[11px] text-gold-200/45">{d.hint}</p>
            </button>
          ))}

          <div className="glass mt-5 space-y-3 p-4">
            <button onClick={download} disabled={busy}
              className="w-full rounded-full bg-gradient-to-l from-gold-600 to-gold-400 py-3
                         text-sm font-bold text-night-950 transition hover:brightness-110
                         disabled:opacity-50">
              {busy ? "جارٍ التوليد..." : "⬇️ تنزيل PNG"}
            </button>
            <button onClick={share} disabled={busy}
              className="w-full rounded-full border border-emerald-500/45 bg-emerald-500/10 py-3
                         text-sm font-bold text-emerald-400 hover:bg-emerald-500/20 disabled:opacity-50">
              📤 مشاركة مباشرة
            </button>
            <button onClick={() => window.print()}
              className="w-full rounded-full border border-gold-500/30 py-3 text-sm
                         text-gold-300 hover:bg-gold-500/10">
              🖨️ طباعة
            </button>
          </div>
        </aside>

        {/* المعاينة */}
        <div className="glass gold-frame flex items-center justify-center overflow-hidden p-6">
          <motion.div key={active}
            initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }}
            style={{ width: design.w * scale, height: design.h * scale }}>
            <div style={{
              width: design.w, height: design.h,
              transform: `scale(${scale})`, transformOrigin: "top right",
            }}>
              <div ref={stage}><design.C m={m} /></div>
            </div>
          </motion.div>
        </div>
      </div>
    </main>
  );
}
