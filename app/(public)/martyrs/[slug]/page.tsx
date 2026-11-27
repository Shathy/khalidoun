// app/(public)/martyrs/[slug]/page.tsx
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { sbServer, sbStatic } from "@/lib/supabase/server";
import { ik } from "@/lib/imagekit";
import BioAccordion from "@/components/martyr/BioAccordion";
import Gallery from "@/components/martyr/Gallery";
import Testimonials from "@/components/martyr/Testimonials";
import CandleButton from "@/components/martyr/CandleButton";
import ViewTracker from "@/components/martyr/ViewTracker";
import ShareBar from "@/components/share/ShareBar";
import type { MartyrFull } from "@/lib/types";

export const revalidate = 300;              // تجديد كل 5 دقائق
export const dynamicParams = true;          // الصفحات غير المبنية تُولَّد عند الطلب

/* ═══════════ البناء المسبق لأحدث 200 صفحة ═══════════ */
export async function generateStaticParams() {
  const sb = sbStatic();
  const { data } = await sb
    .from("martyrs")
    .select("slug")
    .eq("status", "published")
    .not("slug", "is", null)
    .order("updated_at", { ascending: false })
    .limit(200);

  return (data ?? []).map((m) => ({ slug: m.slug! }));
}

/* ═══════════ جلب البيانات ═══════════ */
/* ═══════════ جلب البيانات ═══════════ */
async function getMartyr(slug: string): Promise<MartyrFull | null> {
  const sb = await sbServer();
  // فك تشفير النص العربي
  const decodedSlug = decodeURIComponent(slug);

  const { data } = await sb
    .from("martyrs")
    .select("*, martyr_gallery(*), martyr_testimonials(*)")
    .eq("slug", decodedSlug)
    .eq("status", "published")
    .maybeSingle(); // استخدام maybeSingle أفضل لتجنب الأخطاء عند عدم وجود النتيجة

  return (data as MartyrFull) ?? null;
}


/* ═══════════ الميتاداتا و SEO ═══════════ */
export async function generateMetadata({ params }: any): Promise<Metadata> {
  const { slug } = await params;
  const m = await getMartyr(slug);

  if (!m) return { title: "الصفحة غير موجودة", robots: { index: false } };

  const fullName = [m.full_name, m.family_name].filter(Boolean).join(" ");
  const title = `الشهيد ${fullName}`;

  const place = [m.birth_sub_district, m.birth_governorate].filter(Boolean).join("، ");
  const desc =
    (m.biography?.trim() || m.bio_martyrdom?.trim() || "").slice(0, 155) ||
    `سيرة الشهيد ${fullName}${place ? ` من ${place}` : ""}` +
      `${m.front ? ` — استشهد في جبهة ${m.front}` : ""}.`;

  const keywords = [
    m.full_name, m.family_name, m.nickname, "شهيد", "خالدون",
    m.birth_governorate, m.birth_district, m.birth_sub_district,
    m.front, m.military_unit,
  ].filter(Boolean) as string[];

  return {
    title,
    description: desc,
    keywords,
    alternates: { canonical: `/martyrs/${slug}` },
    openGraph: {
      title,
      description: desc,
      type: "profile",
      locale: "ar_YE",
      url: `/martyrs/${slug}`,
      siteName: "خالِدون",
    },
    twitter: { card: "summary_large_image", title, description: desc },
    // ⚠️ لا تضف images هنا — opengraph-image.tsx يتكفّل بها تلقائياً
  };
}

/* ═══════════ أدوات مساعدة ═══════════ */
const arDate = (d?: string | null) =>
  d
    ? new Date(d).toLocaleDateString("ar-EG-u-nu-arab", {
        year: "numeric", month: "long", day: "numeric",
      })
    : null;

const ageAt = (birth?: string | null, death?: string | null) => {
  if (!birth || !death) return null;
  const b = new Date(birth), x = new Date(death);
  let a = x.getFullYear() - b.getFullYear();
  const mo = x.getMonth() - b.getMonth();
  if (mo < 0 || (mo === 0 && x.getDate() < b.getDate())) a--;
  return a > 0 && a < 120 ? a : null;
};

/* ═══════════ الصفحة ═══════════ */
export default async function MartyrPage({ params }: any) {
  const { slug } = await params;
  const m = await getMartyr(slug);
  if (!m) notFound();

  const gallery = [...(m.martyr_gallery ?? [])].sort(
    (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)
  );
  const testimonials = (m.martyr_testimonials ?? [])
    .filter((t) => t.is_approved)
    .sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at));

  const fullName = [m.full_name, m.family_name].filter(Boolean).join(" ");
  const age = ageAt(m.birth_date, m.death_date);

  const birthPlace = [m.birth_village, m.birth_sub_district, m.birth_district, m.birth_governorate]
    .filter(Boolean).join(" – ");
  const deathPlace = [m.site, m.death_district, m.death_governorate]
    .filter(Boolean).join(" – ");

  /* بطاقات المعلومات — تُخفى الفارغة */
  const facts = [
    { l: "تاريخ الميلاد", v: arDate(m.birth_date) },
    { l: "تاريخ الاستشهاد", v: arDate(m.death_date) },
    { l: "العمر عند الاستشهاد", v: age ? `${age.toLocaleString("ar-EG")} عاماً` : null },
    { l: "مسقط الرأس", v: birthPlace || null },
    { l: "مكان الاستشهاد", v: deathPlace || null },
    { l: "الجبهة", v: m.front },
    { l: "الوحدة العسكرية", v: m.military_unit },
    { l: "الرتبة", v: m.military_rank },
  ].filter((x) => x.v);

  /* روابط تصفّح مترابطة (Internal Linking لـ SEO) */
  const relatedLinks = [
    m.family_name && {
      l: `شهداء ${m.family_name}`,
      h: `/stats/families/${encodeURIComponent(m.family_name)}`,
      i: "🏷️",
    },
    m.birth_governorate && {
      l: `شهداء ${m.birth_governorate}`,
      h: `/stats/geo/${encodeURIComponent(m.birth_governorate)}`,
      i: "📍",
    },
    m.front && {
      l: `شهداء جبهة ${m.front}`,
      h: `/martyrs?front=${encodeURIComponent(m.front)}`,
      i: "⚔️",
    },
    m.military_unit && {
      l: `شهداء ${m.military_unit}`,
      h: `/martyrs?unit=${encodeURIComponent(m.military_unit)}`,
      i: "🎖️",
    },
  ].filter(Boolean) as { l: string; h: string; i: string }[];

  /* ═══ Structured Data ═══ */
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${site}/martyrs/${slug}#person`,
        name: fullName,
        alternateName: m.nickname ?? undefined,
        birthDate: m.birth_date ?? undefined,
        deathDate: m.death_date ?? undefined,
        birthPlace: birthPlace ? { "@type": "Place", name: birthPlace } : undefined,
        deathPlace: deathPlace ? { "@type": "Place", name: deathPlace } : undefined,
        image: m.main_image ?? undefined,
        description: m.biography ?? undefined,
        jobTitle: m.military_rank ?? undefined,
        memberOf: m.military_unit
          ? { "@type": "Organization", name: m.military_unit }
          : undefined,
        url: `${site}/martyrs/${slug}`,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "الرئيسية", item: site },
          { "@type": "ListItem", position: 2, name: "جدارية الشهداء", item: `${site}/martyrs` },
          { "@type": "ListItem", position: 3, name: fullName },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ViewTracker slug={slug} />

      {/* ═══════════ الغلاف البطولي ═══════════ */}
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          {m.main_image && (
            <Image
              src={ik(m.main_image, { w: 1400, blur: 60, q: 40 })}
              alt="" fill priority
              className="scale-110 object-cover opacity-25"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b
                          from-night-950/70 via-night-950/88 to-night-950" />
        </div>

        {/* فتات الخبز */}
        <nav aria-label="مسار التصفح"
          className="mx-auto max-w-6xl px-5 pt-6 text-[11px] text-gold-200/40">
          <Link href="/" className="hover:text-gold-300">الرئيسية</Link>
          <span className="mx-2 text-gold-500/40">‹</span>
          <Link href="/martyrs" className="hover:text-gold-300">جدارية الشهداء</Link>
          <span className="mx-2 text-gold-500/40">‹</span>
          <span className="text-gold-300">{m.full_name}</span>
        </nav>

        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-[320px_1fr] md:py-20">
          {/* الصورة */}
          <div className="rise mx-auto w-full max-w-[300px]">
            <div className="gold-frame relative aspect-[3/4] overflow-hidden rounded-3xl
                            shadow-[0_0_60px_-15px_rgba(201,162,39,.5)]">
              {m.main_image ? (
                <Image
                  src={ik(m.main_image, { w: 700 })}
                  alt={`صورة الشهيد ${fullName}`}
                  fill priority sizes="300px" className="object-cover"
                />
              ) : (
                <div className="grid h-full place-items-center bg-night-850 text-6xl text-gold-500/30">
                  🕊️
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-night-950/55 to-transparent" />
            </div>
          </div>

          {/* المعلومات */}
          <div className="rise space-y-6 text-center md:text-right">
            <div className="flex flex-wrap items-center justify-center gap-2 md:justify-start">
              <span className="rounded-full border border-gold-500/40 bg-gold-500/10 px-4 py-1.5
                               text-xs font-semibold tracking-wide text-gold-300">
                🕊️ شهيد الوطن
              </span>
              {m.verified_at && (
                <span className="rounded-full border border-emerald-500/35 bg-emerald-500/10
                                 px-4 py-1.5 text-xs text-emerald-400">
                  ✔️ موثّق رسمياً
                </span>
              )}
            </div>

            <h1 className="font-display text-4xl leading-tight text-gold-200 md:text-6xl">
              {m.full_name}
              {m.family_name && <span className="text-gold-500"> {m.family_name}</span>}
            </h1>

            {m.nickname && (
              <p className="text-lg text-gold-300/70">المكنّى بـ «{m.nickname}»</p>
            )}

            <p className="font-display text-base leading-loose text-emerald-400/90 md:text-lg">
              ﴿ وَلَا تَحْسَبَنَّ الَّذِينَ قُتِلُوا فِي سَبِيلِ اللَّهِ أَمْوَاتًا
              بَلْ أَحْيَاءٌ عِندَ رَبِّهِمْ يُرْزَقُونَ ﴾
            </p>

            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 pt-3 text-right lg:grid-cols-4">
              {facts.map((f) => (
                <div key={f.l} className="border-r-2 border-gold-500/25 pr-3">
                  <dt className="text-[11px] text-gold-200/45">{f.l}</dt>
                  <dd className="mt-1 text-sm font-semibold leading-snug text-gold-200">{f.v}</dd>
                </div>
              ))}
            </dl>

            <ShareBar slug={slug} name={fullName} />
          </div>
        </div>
      </header>

      {/* ═══════════ المحتوى ═══════════ */}
      <main className="mx-auto grid max-w-6xl gap-10 px-5 pb-24 lg:grid-cols-[1fr_320px]">
        <div className="space-y-14">
          {m.biography && (
            <p className="glass p-7 text-[16px] leading-[2.2] text-gold-200/85">
              {m.biography}
            </p>
          )}

          <BioAccordion martyr={m} />
          <Gallery items={gallery} />
          <Testimonials martyrId={m.id} martyrName={m.full_name} items={testimonials} />

          {/* روابط ذات صلة */}
          {relatedLinks.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-display text-2xl text-gold-300">تصفّح ذا صلة</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {relatedLinks.map((r) => (
                  <Link key={r.h} href={r.h}
                    className="glass flex items-center gap-3 p-4 text-sm text-gold-200/80
                               transition hover:border-gold-500/50 hover:text-gold-200">
                    <span className="text-lg">{r.i}</span>
                    <span className="flex-1">{r.l}</span>
                    <span className="text-gold-500/60">‹</span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* ═══ الشريط الجانبي ═══ */}
        <aside className="space-y-6 lg:sticky lg:top-6 lg:h-fit">
          <CandleButton martyrId={m.id} initial={m.candles_count} />

          <div className="glass p-5">
            <h3 className="mb-3 font-display text-lg text-gold-300">توثيق</h3>
            <ul className="space-y-2.5 text-xs text-gold-200/70">
              <li className="flex items-center gap-2">
                👁️ <span className="tabular-nums">
                  {m.views_count.toLocaleString("ar-EG")}</span> زيارة
              </li>
              {m.death_date_hijri && <li>📅 الهجري: {m.death_date_hijri}</li>}
              {m.occupation && <li>💼 {m.occupation}</li>}
              {m.education_level && <li>🎓 {m.education_level}</li>}
              {m.marital_status && (
                <li>
                  🏡 {m.marital_status}
                  {!!m.children_count && ` — ${m.children_count.toLocaleString("ar-EG")} من الأبناء`}
                </li>
              )}
              {m.source_ref && (
                <li className="border-t border-gold-500/12 pt-2.5 text-gold-200/45">
                  📋 المرجع: {m.source_ref}
                </li>
              )}
            </ul>
          </div>

          <Link href={`/card/${slug}`}
            className="block rounded-2xl bg-gradient-to-l from-gold-600 to-gold-400 p-4
                       text-center font-bold text-night-950 transition hover:brightness-110">
            🏅 توليد الوسام وبطاقات المشاركة
          </Link>

          <Link href="/contribute"
            className="glass block p-4 text-center text-xs text-gold-200/60
                       transition hover:text-gold-300">
            🤝 لديك معلومة إضافية عنه؟ شاركنا بها
          </Link>
        </aside>
      </main>
    </>
  );
}
