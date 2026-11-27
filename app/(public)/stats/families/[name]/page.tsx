// app/(public)/stats/families/[name]/page.tsx
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { sbServer, sbStatic } from "@/lib/supabase/server";
import { ik } from "@/lib/imagekit";
import BarList from "@/components/stats/BarList";
import YearChart from "@/components/stats/YearChart";
import { EmptyState } from "@/components/ui";
import type { FamilyProfile } from "@/lib/types";

export const revalidate = 1800;

/** أشهر 50 لقباً تُبنى مسبقاً، والبقية عند الطلب */
export async function generateStaticParams() {
  const sb = sbStatic();
  const { data } = await sb.rpc("family_cloud", { p_limit: 50 });
  return (data ?? []).map(f => ({ name: encodeURIComponent(f.name) }));
}

async function getProfile(name: string): Promise<FamilyProfile | null> {
  const sb = await sbServer();
  const { data } = await sb.rpc("family_profile", { p_name: name });
  return data && data.total > 0 ? data : null;
}

export async function generateMetadata({ params }: any): Promise<Metadata> {
  const { name } = await params;
  const decoded = decodeURIComponent(name);
  const d = await getProfile(decoded);
  if (!d) return { title: "لقب غير موجود" };

  const govs = (d.geo ?? []).slice(0, 3).map(g => g.name).join("، ");
  const title = `شهداء ${decoded} — ${d.total} شهيداً`;
  const description =
    `توثيق ${d.total} شهيداً من ${decoded}${govs ? ` في ${govs}` : ""}، ` +
    `مع توزيعهم الجغرافي وجبهاتهم ووحداتهم وسنوات استشهادهم.`;

  return {
    title, description,
    alternates: { canonical: `/stats/families/${encodeURIComponent(decoded)}` },
    openGraph: { title, description, type: "website", locale: "ar_YE" },
  };
}

export default async function FamilyPage({ params }: any) {
  const { name } = await params;
  const decoded = decodeURIComponent(name);
  const d = await getProfile(decoded);
  if (!d) notFound();

  const topGov = d.geo?.[0]?.name;
  const span = (() => {
    const ys = (d.years ?? []).map(y => Number(y.name)).filter(Boolean);
    return ys.length ? `${Math.min(...ys)} – ${Math.max(...ys)}` : null;
  })();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `شهداء ${decoded}`,
    description: `سجل ${d.total} شهيداً من ${decoded}`,
    numberOfItems: d.total,
    hasPart: (d.martyrs ?? []).slice(0, 30).map(m => ({
      "@type": "Person",
      name: m.full_name,
      url: `${process.env.NEXT_PUBLIC_SITE_URL}/martyrs/${m.slug}`,
      deathDate: m.death_date,
    })),
  };

  return (
    <main className="mx-auto max-w-7xl space-y-12 px-5 py-12">
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav className="flex items-center gap-2 text-xs">
        <Link href="/stats"
          className="rounded-full border border-gold-500/30 px-3 py-1.5 text-gold-200/70">
          أرقامٌ من نور
        </Link>
        <span className="text-gold-500/40">‹</span>
        <span className="rounded-full bg-gold-500 px-3 py-1.5 font-bold text-night-950">
          {decoded}
        </span>
      </nav>

      {/* الترويسة */}
      <header className="glass gold-frame relative overflow-hidden p-10 text-center">
        <div className="pointer-events-none absolute -top-24 right-1/2 h-56 w-56
                        translate-x-1/2 rounded-full bg-gold-500/20 blur-3xl" />
        <p className="relative text-[11px] tracking-[.4em] text-gold-500">ل ق ب &nbsp; خ ا ل د</p>
        <h1 className="relative mt-3 font-display text-6xl text-gold-200">{decoded}</h1>
        <p className="relative mt-5 font-display text-2xl text-emerald-400">
          قدّمت <span className="tabular-nums">{d.total.toLocaleString("ar-EG")}</span> شهيداً
        </p>

        <div className="relative mt-7 flex flex-wrap justify-center gap-3 text-xs">
          {topGov && (
            <span className="rounded-full border border-gold-500/30 px-4 py-2 text-gold-200/70">
              📍 أكثرهم من {topGov}
            </span>
          )}
          {span && (
            <span className="rounded-full border border-gold-500/30 px-4 py-2 text-gold-200/70 tabular-nums">
              🕊️ {span}
            </span>
          )}
          <span className="rounded-full border border-gold-500/30 px-4 py-2 text-gold-200/70">
            ⚔️ {(d.fronts ?? []).length} جبهة
          </span>
        </div>
      </header>

      {/* التحليلات */}
      <section className="grid gap-5 lg:grid-cols-2">
        <BarList title="التوزيع الجغرافي" rows={d.geo ?? []} max={10}
                 href={n => `/stats/geo/${encodeURIComponent(n)}`} />
        <BarList title="الجبهات" rows={d.fronts ?? []} max={10} accent="emerald"
                 href={n => `/martyrs?front=${encodeURIComponent(n)}`} />
        <BarList title="الوحدات العسكرية" rows={d.units ?? []} max={10} accent="emerald" />
        <YearChart rows={(d.years ?? []).map(y => ({ name: Number(y.name), value: y.value }))} />
      </section>

      {/* الشهداء */}
      <section className="space-y-5">
        <h2 className="font-display text-2xl text-gold-300">
          شهداء {decoded}
          <span className="mr-2 text-sm text-gold-200/40 tabular-nums">
            ({(d.martyrs ?? []).length.toLocaleString("ar-EG")})
          </span>
        </h2>

        {d.martyrs?.length ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {d.martyrs.map(m => (
              <Link key={m.id} href={`/martyrs/${m.slug}`}
                className="group relative block aspect-[3/4] overflow-hidden rounded-2xl
                           border border-gold-500/15 transition hover:border-gold-500/60
                           hover:shadow-[0_0_30px_-8px_rgba(201,162,39,.55)]">
                <Image src={ik(m.main_image, { w: 380, h: 500 })} alt={m.full_name} fill
                       sizes="(max-width:640px) 50vw, 16vw"
                       className="object-cover grayscale transition duration-700
                                  group-hover:scale-[1.08] group-hover:grayscale-0" />
                <div className="absolute inset-0 bg-gradient-to-t from-night-950 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-3">
                  <p className="line-clamp-2 text-[13px] font-bold leading-snug text-gold-200">
                    {m.full_name}
                  </p>
                  {m.death_date && (
                    <p className="mt-0.5 text-[10px] text-gold-500/85 tabular-nums">
                      {new Date(m.death_date).getFullYear()}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState title="لا توجد سجلات منشورة لهذا اللقب بعد"
            action={{ href: "/contribute", label: "ساهم بالتوثيق" }} />
        )}
      </section>
    </main>
  );
}
