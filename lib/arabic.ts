// lib/arabic.ts — نفس منطق norm_ar في SQL
const MAP: Record<string, string> = {
  "أ":"ا","إ":"ا","آ":"ا","ٱ":"ا","ى":"ي","ئ":"ي","ؤ":"و","ة":"ه",
};
export const normalizeArabic = (s = "") =>
  s.replace(/[\u064B-\u0652\u0640\u0670]/g, "")
   .replace(/[أإآٱىئؤة]/g, c => MAP[c] ?? c)
   .replace(/\s+/g, " ").trim().toLowerCase();
