// components/share/ShareBar.tsx
"use client";
import { useState } from "react";

export default function ShareBar({ slug, name }: { slug: string; name: string }) {
  const [copied, setCopied] = useState(false);
  const url = `${process.env.NEXT_PUBLIC_SITE_URL}/martyrs/${slug}`;
  const text = `تعرّف على سيرة الشهيد ${name} 🕊️`;

  const links = [
    { n: "واتساب", i: "💬", h: `https://wa.me/?text=${encodeURIComponent(text + " " + url)}` },
    { n: "تويتر",  i: "𝕏",  h: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}` },
    { n: "تيليجرام", i: "✈️", h: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}` },
    { n: "فيسبوك", i: "f",  h: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` },
  ];

  async function copy() {
    await navigator.clipboard.writeText(url);
    setCopied(true); setTimeout(() => setCopied(false), 2200);
  }

  async function native() {
    if (navigator.share) await navigator.share({ title: name, text, url });
    else copy();
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-2 pt-4 md:justify-start">
      <span className="text-[11px] text-gold-200/40">انشر ذكراه:</span>

      {links.map(l => (
        <a key={l.n} href={l.h} target="_blank" rel="noopener" title={l.n}
          className="grid h-10 w-10 place-items-center rounded-full border border-gold-500/25
                     text-sm text-gold-300 transition hover:border-gold-500/70 hover:bg-gold-500/12">
          {l.i}
        </a>
      ))}

      <button onClick={copy} title="نسخ الرابط"
        className="grid h-10 w-10 place-items-center rounded-full border border-gold-500/25
                   text-gold-300 transition hover:bg-gold-500/12">
        {copied ? "✔️" : "🔗"}
      </button>

      <button onClick={native}
        className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-5 py-2.5
                   text-xs font-semibold text-emerald-400 hover:bg-emerald-500/20 md:hidden">
        📤 مشاركة
      </button>

      {copied && <span className="text-[11px] text-emerald-400">تم نسخ الرابط</span>}
    </div>
  );
}
