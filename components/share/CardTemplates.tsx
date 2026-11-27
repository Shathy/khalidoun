// components/share/CardTemplates.tsx
"use client";
import { ik } from "@/lib/imagekit";

export type M = {
  slug: string; full_name: string; family_name?: string | null;
  main_image: string | null; birth_governorate?: string | null;
  birth_district?: string | null; birth_sub_district?: string | null;
  death_governorate?: string | null; death_district?: string | null;
  front?: string | null; site?: string | null; military_unit?: string | null;
  birth_date?: string | null; death_date?: string | null;
};

export const hijriOrAr = (d?: string | null) =>
  d ? new Date(d).toLocaleDateString("ar-EG-u-nu-arab",
      { year: "numeric", month: "long", day: "numeric" }) : "—";

const Logo = ({ mono = false }: { mono?: boolean }) => (
  <div className={`flex items-center gap-2 text-[13px] font-bold
                  ${mono ? "text-neutral-700" : "text-gold-400"}`}>
    <span>🕊️</span><span className="font-display text-base">خالِدون</span>
    <span className={`text-[10px] font-normal ${mono ? "text-neutral-500" : "text-gold-200/50"}`}>
      منصة توثيق سير الشهداء
    </span>
  </div>
);

/* ═══════════ 1) الوسام التذكاري — ملوّن ═══════════ */
export function MedalColor({ m }: { m: M }) {
  return (
    <div className="relative flex h-[1120px] w-[794px] flex-col items-center
                    overflow-hidden bg-[#070B12] p-12 text-center"
         style={{ backgroundImage:
           "radial-gradient(700px 380px at 50% 0%, rgba(201,162,39,.18), transparent 65%)" }}>
      {/* إطار مزدوج */}
      <div className="pointer-events-none absolute inset-6 rounded-[28px] border-2 border-gold-500/70" />
      <div className="pointer-events-none absolute inset-9 rounded-[22px] border border-gold-500/25" />

      {/* زخرفة علوية */}
      <div className="mt-4 text-4xl text-gold-500">❈ ❋ ❈</div>

      <p className="mt-6 text-[13px] tracking-[.5em] text-gold-500">و س ا م &nbsp; ا ل خ ل و د</p>

      <div className="relative mt-8 h-[420px] w-[330px] overflow-hidden rounded-3xl
                      border-[3px] border-gold-500 shadow-[0_0_60px_-10px_rgba(201,162,39,.7)]">
        <img src={ik(m.main_image, { w: 700, h: 900 })} alt=""
             className="h-full w-full object-cover" crossOrigin="anonymous" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070B12]/50 to-transparent" />
      </div>

      <h1 className="mt-8 font-display text-[52px] leading-tight text-gold-200">{m.full_name}</h1>
      {m.family_name && (
        <p className="mt-1 font-display text-3xl text-gold-500">{m.family_name}</p>
      )}

      <p className="mt-6 max-w-[560px] font-display text-[20px] leading-[2.1] text-emerald-400/90">
        ﴿ وَلَا تَحْسَبَنَّ الَّذِينَ قُتِلُوا فِي سَبِيلِ اللَّهِ أَمْوَاتًا
        بَلْ أَحْيَاءٌ عِندَ رَبِّهِمْ يُرْزَقُونَ ﴾
      </p>

      <div className="mt-8 grid w-full max-w-[560px] grid-cols-2 gap-y-5 text-right">
        {[
          ["تاريخ الميلاد", hijriOrAr(m.birth_date)],
          ["تاريخ الاستشهاد", hijriOrAr(m.death_date)],
          ["مسقط الرأس", [m.birth_sub_district, m.birth_governorate].filter(Boolean).join(" – ") || "—"],
          ["الجبهة", m.front ?? "—"],
        ].map(([l, v]) => (
          <div key={l} className="border-r-2 border-gold-500/40 pr-4">
            <p className="text-[11px] text-gold-200/45">{l}</p>
            <p className="mt-1 text-[17px] font-semibold text-gold-200">{v}</p>
          </div>
        ))}
      </div>

      <div className="mt-auto w-full">
        <div className="mx-auto mb-4 h-px w-2/3 bg-gradient-to-l
                        from-transparent via-gold-500/50 to-transparent" />
        <div className="flex items-center justify-between px-2">
          <Logo />
          <p className="text-[11px] text-gold-200/35" dir="ltr">
            khaledoun.org/martyrs/{m.slug}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ═══════════ 2) الوسام — أبيض وأسود للطباعة ═══════════ */
export function MedalMono({ m }: { m: M }) {
  return (
    <div className="relative flex h-[1120px] w-[794px] flex-col items-center
                    bg-white p-12 text-center text-neutral-900">
      <div className="pointer-events-none absolute inset-6 rounded-[28px] border-2 border-neutral-800" />
      <div className="pointer-events-none absolute inset-9 rounded-[22px] border border-neutral-300" />

      <div className="mt-4 text-3xl text-neutral-400">❈ ❋ ❈</div>
      <p className="mt-6 text-[13px] tracking-[.5em] text-neutral-500">و س ا م &nbsp; ا ل خ ل و د</p>

      <div className="mt-8 h-[420px] w-[330px] overflow-hidden rounded-2xl border-2 border-neutral-800">
        <img src={ik(m.main_image, { w: 700, h: 900, grayscale: true })} alt=""
             className="h-full w-full object-cover" crossOrigin="anonymous" />
      </div>

      <h1 className="mt-8 font-display text-[52px] leading-tight">{m.full_name}</h1>
      {m.family_name && <p className="mt-1 font-display text-3xl text-neutral-600">{m.family_name}</p>}

      <p className="mt-6 max-w-[560px] font-display text-[19px] leading-[2.1] text-neutral-700">
        ﴿ وَلَا تَحْسَبَنَّ الَّذِينَ قُتِلُوا فِي سَبِيلِ اللَّهِ أَمْوَاتًا
        بَلْ أَحْيَاءٌ عِندَ رَبِّهِمْ يُرْزَقُونَ ﴾
      </p>

      <div className="mt-8 grid w-full max-w-[560px] grid-cols-2 gap-y-5 text-right">
        {[
          ["تاريخ الميلاد", hijriOrAr(m.birth_date)],
          ["تاريخ الاستشهاد", hijriOrAr(m.death_date)],
          ["مسقط الرأس", [m.birth_sub_district, m.birth_governorate].filter(Boolean).join(" – ") || "—"],
          ["الوحدة", m.military_unit ?? "—"],
        ].map(([l, v]) => (
          <div key={l} className="border-r-2 border-neutral-400 pr-4">
            <p className="text-[11px] text-neutral-500">{l}</p>
            <p className="mt-1 text-[17px] font-semibold">{v}</p>
          </div>
        ))}
      </div>

      <div className="mt-auto w-full">
        <div className="mx-auto mb-4 h-px w-2/3 bg-neutral-300" />
        <div className="flex items-center justify-between px-2">
          <Logo mono />
          <p className="text-[11px] text-neutral-400" dir="ltr">
            khaledoun.org/martyrs/{m.slug}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ═══════════ 3) سوشيال — مربّع كلاسيكي 1080×1080 ═══════════ */
export function SocialClassic({ m }: { m: M }) {
  return (
    <div className="relative flex h-[1080px] w-[1080px] flex-row-reverse items-center
                    overflow-hidden bg-[#070B12] p-16"
         style={{ backgroundImage:
           "radial-gradient(600px 500px at 85% 10%, rgba(201,162,39,.20), transparent 65%)" }}>
      <div className="relative h-[720px] w-[540px] shrink-0 overflow-hidden rounded-[36px]
                      border-[3px] border-gold-500 shadow-[0_0_90px_-20px_rgba(201,162,39,.8)]">
        <img src={ik(m.main_image, { w: 1000, h: 1300 })} alt=""
             className="h-full w-full object-cover" crossOrigin="anonymous" />
      </div>

      <div className="flex flex-1 flex-col justify-center gap-6 pl-12 pr-14 text-right">
        <span className="self-start rounded-full border border-gold-500/60 bg-gold-500/10
                         px-6 py-2 text-[18px] text-gold-300">🕊️ شهيدُ الوطن</span>

        <h1 className="font-display text-[62px] leading-[1.2] text-gold-200">{m.full_name}</h1>
        {m.family_name && <p className="font-display text-[38px] text-gold-500">{m.family_name}</p>}

        <div className="space-y-3 text-[22px] text-gold-200/75">
          <p>📍 مسقط رأسه: {[m.birth_sub_district, m.birth_district, m.birth_governorate]
                              .filter(Boolean).join(" – ") || "—"}</p>
          <p>⚔️ الجبهة: {m.front ?? "—"}{m.site ? ` – ${m.site}` : ""}</p>
          <p>🎖️ الوحدة: {m.military_unit ?? "—"}</p>
          <p>🕊️ استشهد في: {hijriOrAr(m.death_date)}</p>
        </div>

        <div className="mt-4 border-t border-gold-500/30 pt-6"><Logo /></div>
      </div>
    </div>
  );
}

/* ═══════════ 4) سوشيال — بورتريه سينمائي 1080×1350 ═══════════ */
export function SocialCinema({ m }: { m: M }) {
  return (
    <div className="relative h-[1350px] w-[1080px] overflow-hidden bg-black">
      <img src={ik(m.main_image, { w: 1200, h: 1500 })} alt=""
           className="absolute inset-0 h-full w-full object-cover" crossOrigin="anonymous" />
      <div className="absolute inset-0"
           style={{ background: "linear-gradient(to top,#070B12 12%,rgba(7,11,18,.75) 42%,transparent 78%)" }} />

      <div className="absolute inset-x-0 top-14 text-center">
        <span className="rounded-full border border-gold-400/70 bg-black/45 px-8 py-3
                         text-[20px] text-gold-300 backdrop-blur">
          خالِدون · سِجلُّ الشهداء
        </span>
      </div>

      <div className="absolute inset-x-0 bottom-0 p-16 text-right">
        <div className="mb-6 h-1 w-28 rounded-full bg-gold-500" />
        <h1 className="font-display text-[74px] leading-[1.15] text-gold-200">{m.full_name}</h1>
        {m.family_name && <p className="mt-2 font-display text-[42px] text-gold-500">{m.family_name}</p>}

        <div className="mt-7 flex flex-wrap gap-3">
          {[m.birth_governorate && `📍 ${m.birth_governorate}`,
            m.front && `⚔️ ${m.front}`,
            m.death_date && `🕊️ ${new Date(m.death_date).getFullYear()}`,
            m.military_unit && `🎖️ ${m.military_unit}`]
            .filter(Boolean).map(t => (
              <span key={t as string}
                className="rounded-full border border-gold-500/40 bg-black/40 px-5 py-2.5
                           text-[19px] text-gold-200/85 backdrop-blur">{t}</span>
          ))}
        </div>

        <p className="mt-8 font-display text-[24px] leading-[2] text-emerald-400/85">
          ﴿ بَلْ أَحْيَاءٌ عِندَ رَبِّهِمْ يُرْزَقُونَ ﴾
        </p>

        <div className="mt-8 border-t border-gold-500/25 pt-6"><Logo /></div>
      </div>
    </div>
  );
}

/* ═══════════ 5) سوشيال — ستوري 1080×1920 ═══════════ */
export function SocialStory({ m }: { m: M }) {
  return (
    <div className="relative flex h-[1920px] w-[1080px] flex-col items-center
                    justify-center overflow-hidden bg-[#070B12] px-16 text-center"
         style={{ backgroundImage:
           "radial-gradient(760px 760px at 50% 26%, rgba(201,162,39,.20), transparent 68%)" }}>
      <p className="text-[22px] tracking-[.45em] text-gold-500">ذ ك ر ى &nbsp; خ ا ل د ة</p>

      <div className="mt-14 h-[760px] w-[620px] overflow-hidden rounded-[48px]
                      border-4 border-gold-500 shadow-[0_0_120px_-24px_rgba(201,162,39,.85)]">
        <img src={ik(m.main_image, { w: 1200, h: 1500 })} alt=""
             className="h-full w-full object-cover" crossOrigin="anonymous" />
      </div>

      <h1 className="mt-14 font-display text-[76px] leading-[1.2] text-gold-200">{m.full_name}</h1>
      {m.family_name && <p className="mt-3 font-display text-[46px] text-gold-500">{m.family_name}</p>}

      <div className="mt-10 space-y-4 text-[26px] text-gold-200/75">
        <p>📍 {[m.birth_sub_district, m.birth_governorate].filter(Boolean).join(" – ") || "—"}</p>
        <p>⚔️ {m.front ?? "—"} {m.site ? `– ${m.site}` : ""}</p>
        <p>🕊️ {hijriOrAr(m.death_date)}</p>
      </div>

      <div className="mt-16 flex flex-col items-center gap-3">
        <div className="h-px w-64 bg-gradient-to-l from-transparent via-gold-500/60 to-transparent" />
        <Logo />
        <p className="text-[18px] text-gold-200/35" dir="ltr">khaledoun.org</p>
      </div>
    </div>
  );
}
