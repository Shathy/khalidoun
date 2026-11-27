// app/(public)/martyrs/[slug]/opengraph-image.tsx
import { ImageResponse } from "next/og";
import { createClient } from "@supabase/supabase-js";

export const runtime = "edge";
export const alt = "بطاقة تعريف الشهيد — منصة خالدون";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const sb = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

async function loadFont() {
  const res = await fetch(
    "https://cdn.jsdelivr.net/fontsource/fonts/amiri@latest/arabic-700-normal.ttf"
  );
  if (!res.ok) throw new Error("font");
  return res.arrayBuffer();
}

export default async function Image({ params }: { params: { slug: string } }) {
  const { data: m } = await sb
    .from("martyrs")
    .select("full_name, family_name, nickname, main_image, death_date, birth_governorate, front, military_unit")
    .eq("slug", params.slug)
    .eq("status", "published")
    .single();

  const font = await loadFont();

  const G = { d: "#070B12", m: "#111A2C", gold: "#C9A227",
              light: "#F7E9C0", soft: "#EDD79A", em: "#34D399" };

  if (!m) {
    return new ImageResponse(
      (
        <div style={{
          width: "100%", height: "100%", display: "flex",
          alignItems: "center", justifyContent: "center",
          background: G.d, color: G.soft, fontFamily: "Amiri", fontSize: 56,
        }}>
          🕊️ خالِدون — منصة توثيق سير الشهداء
        </div>
      ),
      { ...size, fonts: [{ name: "Amiri", data: font, weight: 700, style: "normal" }] }
    );
  }

  const photo = m.main_image
    ? `${m.main_image}${m.main_image.includes("?") ? "&" : "?"}tr=w-460,h-600,fo-face,q-85,f-jpg`
    : null;
  const year = m.death_date ? new Date(m.death_date).getFullYear() : null;

  const chips = [
    m.birth_governorate && `📍 ${m.birth_governorate}`,
    m.front && `⚔️ ${m.front}`,
    m.military_unit && `🎖️ ${m.military_unit}`,
    year && `🕊️ ${year}`,
  ].filter(Boolean) as string[];

  return new ImageResponse(
    (
      <div style={{
        width: "100%", height: "100%", display: "flex", flexDirection: "row-reverse",
        background: `linear-gradient(135deg, ${G.d} 0%, ${G.m} 55%, ${G.d} 100%)`,
        fontFamily: "Amiri", direction: "rtl", position: "relative",
      }}>
        {/* توهج */}
        <div style={{
          position: "absolute", top: -180, right: -140, width: 560, height: 560,
          borderRadius: 999, background: "rgba(201,162,39,0.22)", filter: "blur(100px)",
          display: "flex",
        }} />
        {/* إطار داخلي */}
        <div style={{
          position: "absolute", inset: 22, borderRadius: 26,
          border: `1px solid rgba(201,162,39,0.35)`, display: "flex",
        }} />

        {/* الصورة */}
        <div style={{ display: "flex", alignItems: "center", padding: "0 52px" }}>
          <div style={{
            width: 330, height: 430, borderRadius: 26, overflow: "hidden",
            border: `3px solid ${G.gold}`, display: "flex",
            background: G.m, boxShadow: "0 0 80px rgba(201,162,39,0.45)",
          }}>
            {photo
              ? <img src={photo} width={330} height={430} style={{ objectFit: "cover" }} />
              : <div style={{
                  width: "100%", height: "100%", display: "flex",
                  alignItems: "center", justifyContent: "center",
                  fontSize: 96, color: G.gold,
                }}>🕊️</div>}
          </div>
        </div>

        {/* النصوص */}
        <div style={{
          flex: 1, display: "flex", flexDirection: "column",
          justifyContent: "center", padding: "56px 10px 56px 60px", gap: 16,
        }}>
          <div style={{
            display: "flex", alignSelf: "flex-start", padding: "7px 24px",
            border: `1px solid rgba(201,162,39,0.6)`, borderRadius: 999,
            color: G.soft, fontSize: 21,
          }}>
            🕊️ الشهيد الخالد
          </div>

          <div style={{
            display: "flex", fontSize: m.full_name.length > 22 ? 54 : 66,
            color: G.light, lineHeight: 1.24,
          }}>
            {m.full_name}
          </div>

          {m.family_name && (
            <div style={{ display: "flex", fontSize: 38, color: G.gold }}>
              {m.family_name}
            </div>
          )}

          {m.nickname && (
            <div style={{ display: "flex", fontSize: 24, color: "rgba(247,233,192,0.6)" }}>
              «{m.nickname}»
            </div>
          )}

          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 8 }}>
            {chips.map(c => (
              <div key={c} style={{
                display: "flex", padding: "8px 18px", borderRadius: 999,
                border: "1px solid rgba(201,162,39,0.32)",
                background: "rgba(0,0,0,0.28)",
                fontSize: 21, color: "rgba(247,233,192,0.82)",
              }}>{c}</div>
            ))}
          </div>

          <div style={{ display: "flex", marginTop: 6, fontSize: 23, color: G.em }}>
            ﴿ بَلْ أَحْيَاءٌ عِندَ رَبِّهِمْ يُرْزَقُونَ ﴾
          </div>

          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            marginTop: 20, paddingTop: 20,
            borderTop: "1px solid rgba(201,162,39,0.28)",
          }}>
            <div style={{ display: "flex", fontSize: 23, color: G.gold }}>
              🕊️ خالِدون — منصة توثيق سير الشهداء
            </div>
            <div style={{ display: "flex", fontSize: 17, color: "rgba(247,233,192,0.35)" }}>
              khaledoun.org
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Amiri", data: font, weight: 700, style: "normal" }],
    }
  );
}
