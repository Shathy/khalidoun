// components/martyr/Gallery.tsx
"use client";
import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ik } from "@/lib/imagekit";

type Item = { id: number; media_type: string; file_path: string; thumbnail?: string; caption?: string };

const ytId = (u: string) => u.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/)?.[1];

export default function Gallery({ items }: { items: Item[] }) {
  const [idx, setIdx] = useState<number | null>(null);
  const media = items.slice(0, 10);

  const move = useCallback((d: number) => {
    setIdx(p => p === null ? p : (p + d + media.length) % media.length);
  }, [media.length]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (idx === null) return;
      if (e.key === "Escape") setIdx(null);
      if (e.key === "ArrowLeft") move(1);    // RTL
      if (e.key === "ArrowRight") move(-1);
    };
    window.addEventListener("keydown", h);
    document.body.style.overflow = idx !== null ? "hidden" : "";
    return () => window.removeEventListener("keydown", h);
  }, [idx, move]);

  if (!media.length) return null;
  const cur = idx !== null ? media[idx] : null;

  return (
    <section className="space-y-4">
      <h2 className="font-display text-2xl text-gold-300">
        ألبوم الذكريات
        <span className="mr-2 text-sm text-gold-200/40">({media.length})</span>
      </h2>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {media.map((m, i) => {
          const isVid = m.media_type === "video";
          const isLink = m.media_type === "external_link" || m.media_type === "article";
          const thumb = isVid && ytId(m.file_path)
            ? `https://i.ytimg.com/vi/${ytId(m.file_path)}/hqdefault.jpg`
            : m.thumbnail || m.file_path;

          if (isLink) return (
            <a key={m.id} href={m.file_path} target="_blank" rel="noopener"
               className="glass flex aspect-square flex-col items-center justify-center gap-2 p-4 text-center">
              <span className="text-2xl">{m.media_type === "article" ? "📰" : "🔗"}</span>
              <span className="line-clamp-3 text-xs text-gold-200/75">{m.caption ?? "رابط خارجي"}</span>
            </a>
          );

          return (
            <button key={m.id} onClick={() => setIdx(i)}
              className="group relative aspect-square overflow-hidden rounded-xl border border-gold-500/15">
              <Image src={ik(thumb, { w: 400, h: 400 })} alt={m.caption ?? ""} fill
                     sizes="(max-width:640px) 50vw, 25vw"
                     className="object-cover transition duration-700 group-hover:scale-110" />
              <span className="absolute inset-0 bg-gradient-to-t from-night-950/85 via-transparent" />
              {isVid && (
                <span className="absolute inset-0 grid place-items-center">
                  <span className="grid h-12 w-12 place-items-center rounded-full
                                   bg-gold-500/90 text-night-950">▶</span>
                </span>
              )}
              {m.caption && (
                <span className="absolute inset-x-0 bottom-0 line-clamp-2 p-2 text-right
                                 text-[11px] text-gold-200">{m.caption}</span>
              )}
            </button>
          );
        })}
      </div>

      <AnimatePresence>
        {cur && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setIdx(null)}
            className="fixed inset-0 z-50 grid place-items-center bg-night-950/95 p-4 backdrop-blur-xl"
          >
            <button onClick={() => setIdx(null)}
              className="absolute left-5 top-5 grid h-11 w-11 place-items-center rounded-full
                         border border-gold-500/30 text-gold-300 hover:bg-gold-500/15">✕</button>

            {media.length > 1 && (
              <>
                <button onClick={e => { e.stopPropagation(); move(-1); }}
                  className="absolute right-4 grid h-12 w-12 place-items-center rounded-full
                             border border-gold-500/30 text-gold-300 hover:bg-gold-500/15">›</button>
                <button onClick={e => { e.stopPropagation(); move(1); }}
                  className="absolute left-4 grid h-12 w-12 place-items-center rounded-full
                             border border-gold-500/30 text-gold-300 hover:bg-gold-500/15">‹</button>
              </>
            )}

            <motion.div
              key={cur.id} onClick={e => e.stopPropagation()}
              initial={{ scale: .92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              className="max-h-[85vh] w-full max-w-4xl"
            >
              {cur.media_type === "video" && ytId(cur.file_path) ? (
                <iframe className="aspect-video w-full rounded-2xl"
                  src={`https://www.youtube.com/embed/${ytId(cur.file_path)}?autoplay=1`}
                  allow="autoplay; fullscreen" allowFullScreen />
              ) : (
                <img src={ik(cur.file_path, { w: 1600, q: 88 })} alt={cur.caption ?? ""}
                     className="mx-auto max-h-[78vh] rounded-2xl object-contain" />
              )}
              {cur.caption && (
                <p className="mt-4 text-center text-sm text-gold-200/80">{cur.caption}</p>
              )}
              <p className="mt-2 text-center text-xs text-gold-500/60 tabular-nums">
                {idx! + 1} / {media.length}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
