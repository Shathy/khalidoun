// components/admin/ImageUploader.tsx
"use client";
import { useRef, useState } from "react";

type Res = { url: string; fileId: string; thumbnailUrl?: string };

export default function ImageUploader({
  value, onChange, folder = "/martyrs", label = "الصورة الرئيسية",
}: {
  value?: { url: string; fileId?: string } | null;
  onChange: (v: Res | null) => void;
  folder?: string; label?: string;
}) {
  const [pct, setPct] = useState(0);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function upload(file: File) {
    setErr(null);
    if (!file.type.startsWith("image/")) return setErr("يُسمح بالصور فقط");
    if (file.size > 12 * 1024 * 1024) return setErr("الحد الأقصى 12 ميغابايت");

    setBusy(true); setPct(0);
    const auth = await fetch("/api/imagekit/auth").then(r => r.json());

    const fd = new FormData();
    fd.append("file", file);
    fd.append("fileName", `${Date.now()}-${file.name}`);
    fd.append("folder", folder);
    fd.append("useUniqueFileName", "true");
    fd.append("publicKey", process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY!);
    fd.append("signature", auth.signature);
    fd.append("expire", auth.expire);
    fd.append("token", auth.token);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "https://upload.imagekit.io/api/v1/files/upload");
    xhr.upload.onprogress = e => e.lengthComputable && setPct(Math.round(e.loaded / e.total * 100));
    xhr.onload = () => {
      setBusy(false);
      if (xhr.status === 200) {
        const r = JSON.parse(xhr.responseText);
        onChange({ url: r.url, fileId: r.fileId, thumbnailUrl: r.thumbnailUrl });
      } else setErr("فشل الرفع — حاول مجدداً");
    };
    xhr.onerror = () => { setBusy(false); setErr("خطأ في الاتصال"); };
    xhr.send(fd);
  }

  async function remove() {
    if (value?.fileId)
      await fetch("/api/imagekit/auth", {
        method: "DELETE", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileId: value.fileId }),
      });
    onChange(null);
  }

  return (
    <div>
      <label className="mb-2 block text-xs text-gold-200/60">{label}</label>

      {value?.url ? (
        <div className="relative w-48 overflow-hidden rounded-2xl border border-gold-500/40">
          <img src={`${value.url}?tr=w-400,q-70`} alt="" className="aspect-[3/4] w-full object-cover" />
          <button type="button" onClick={remove}
            className="absolute left-2 top-2 grid h-8 w-8 place-items-center rounded-full
                       bg-night-950/85 text-red-400 hover:bg-red-500/25">✕</button>
        </div>
      ) : (
        <div
          onDragOver={e => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={e => { e.preventDefault(); setDrag(false);
                         e.dataTransfer.files[0] && upload(e.dataTransfer.files[0]); }}
          onClick={() => inputRef.current?.click()}
          className={`grid aspect-[3/4] w-48 cursor-pointer place-items-center rounded-2xl
                      border-2 border-dashed text-center transition
            ${drag ? "border-gold-500 bg-gold-500/10" : "border-gold-500/25 hover:border-gold-500/60"}`}>
          {busy ? (
            <div className="w-32">
              <div className="h-1.5 overflow-hidden rounded-full bg-night-800">
                <div className="h-full bg-gold-500 transition-all" style={{ width: `${pct}%` }} />
              </div>
              <p className="mt-2 text-[11px] text-gold-300 tabular-nums">{pct}٪</p>
            </div>
          ) : (
            <div className="px-4">
              <p className="text-2xl">📷</p>
              <p className="mt-2 text-xs text-gold-200/60">اسحب الصورة أو انقر للاختيار</p>
              <p className="mt-1 text-[10px] text-gold-200/35">JPG / PNG · حتى 12MB</p>
            </div>
          )}
        </div>
      )}

      <input ref={inputRef} type="file" accept="image/*" hidden
             onChange={e => e.target.files?.[0] && upload(e.target.files[0])} />
      {err && <p className="mt-2 text-[11px] text-red-400">{err}</p>}
    </div>
  );
}
