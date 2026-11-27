// lib/imagekit.ts — بناء روابط محسّنة
type Opt = { w?: number; h?: number; q?: number; blur?: number; grayscale?: boolean };

export function ik(url: string | null, o: Opt = {}): string {
  if (!url) return "/placeholder-martyr.webp";
  const t = [
    o.w && `w-${o.w}`,
    o.h && `h-${o.h}`,
    `q-${o.q ?? 78}`,
    "f-auto",
    "c-maintain_ratio",
    o.blur && `bl-${o.blur}`,
    o.grayscale && "e-grayscale",
  ].filter(Boolean).join(",");
  return url.includes("?") ? `${url}&tr=${t}` : `${url}?tr=${t}`;
}
