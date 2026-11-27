// components/admin/GalleryManager.tsx
"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase/client";
import ImageUploader from "./ImageUploader";

const MAX = 10;

export default function GalleryManager({ martyrId }: { martyrId: number }) {
  const [items, setItems] = useState<any[]>([]);
  const [type, setType] = useState<"image" | "video" | "external_link" | "article">("image");
  const [url, setUrl] = useState("");
  const [caption, setCaption] = useState("");

  const load = () => supabase().from("martyr_gallery")
    .select("*").eq("martyr_id", martyrId).order("sort_order")
    .then(({ data }) => setItems(data ?? []));

  useEffect(() => { load(); }, [martyrId]);

  async function add(path: string, fileId?: string) {
    if (items.length >= MAX) return alert(`الحد الأقصى ${MAX} وسائط`);
    await supabase().from("martyr_gallery").insert({
      martyr_id: martyrId, media_type: type, file_path: path,
      file_id: fileId, caption, sort_order: items.length,
    });
    setUrl(""); setCaption(""); load();
  }

  async function del(it: any) {
    if (!confirm("حذف هذا العنصر؟")) return;
    if (it.file_id)
      await fetch("/api/imagekit/auth", {
        method: "DELETE", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileId: it.file_id }),
      });
    await supabase().from("martyr_gallery").delete().eq("id", it.id);
    load();
  }

  async function move(i: number, dir: number) {
    const j = i + dir; if (j < 0 || j >= items.length) return;
    const a = items[i], b = items[j];
    await Promise.all([
      supabase().from("martyr_gallery").update({ sort_order: j }).eq("id", a.id),
      supabase().from("martyr_gallery").update({ sort_order: i }).eq("id", b.id),
    ]);
    load();
  }

  const inp = "w-full rounded-xl border border-gold-500/20 bg-night-900/60 px-4 py-3 text-sm outline-none focus:border-gold-500/60";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-lg text-gold-300">ألبوم الوسائط</h3>
        <span className={`text-xs tabular-nums ${items.length >= MAX ? "text-red-400" : "text-gold-200/50"}`}>
          {items.length} / {MAX}
        </span>
      </div>

      {items.length < MAX && (
        <div className="rounded-2xl border border-gold-500/20 p-5">
          <div className="mb-4 flex flex-wrap gap-2">
            {([["image","🖼️ صورة"],["video","🎬 فيديو"],["external_link","🔗 رابط"],["article","📰 مقال"]] as const)
              .map(([v, l]) => (
                <button key={v} onClick={() => setType(v as any)}
                  className={`rounded-full px-4 py-1.5 text-xs transition
                    ${type === v ? "bg-gold-500 font-bold text-night-950"
                                 : "border border-gold-500/25 text-gold-200/60"}`}>
                  {l}
                </button>
            ))}
          </div>

          <input className={`${inp} mb-3`} placeholder="وصف مختصر (اختياري)"
            value={caption} onChange={e => setCaption(e.target.value)} />

          {type === "image" ? (
            <ImageUploader label="ارفع صورة الألبوم" folder="/martyrs/gallery"
              value={null} onChange={v => v && add(v.url, v.fileId)} />
          ) : (
            <div className="flex gap-3">
              <input className={inp} dir="ltr" placeholder="https://youtube.com/watch?v=..."
                value={url} onChange={e => setUrl(e.target.value)} />
              <button onClick={() => url.trim() && add(url.trim())}
                className="shrink-0 rounded-xl bg-gold-500 px-6 text-sm font-bold text-night-950">
                إضافة
              </button>
            </div>
          )}
        </div>
      )}

      <ul className="grid gap-3 sm:grid-cols-2">
        {items.map((it, i) => (
          <li key={it.id} className="flex items-center gap-3 rounded-xl border
                                     border-gold-500/15 bg-night-900/40 p-3">
            {it.media_type === "image" ? (
              <img src={`${it.file_path}?tr=w-120,h-120`} alt=""
                   className="h-16 w-16 shrink-0 rounded-lg object-cover" />
            ) : (
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-lg
                               bg-night-850 text-2xl">
                {it.media_type === "video" ? "🎬" : it.media_type === "article" ? "📰" : "🔗"}
              </span>
            )}

            <div className="min-w-0 flex-1">
              <p className="truncate text-xs text-gold-200">{it.caption || "بدون وصف"}</p>
              <p className="truncate text-[10px] text-gold-200/35" dir="ltr">{it.file_path}</p>
            </div>

            <div className="flex shrink-0 gap-1">
              <button onClick={() => move(i, -1)} className="px-1.5 text-gold-500 hover:text-gold-300">▲</button>
              <button onClick={() => move(i, 1)}  className="px-1.5 text-gold-500 hover:text-gold-300">▼</button>
              <button onClick={() => del(it)}     className="px-1.5 text-red-400 hover:text-red-300">✕</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
