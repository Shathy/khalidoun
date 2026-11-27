// app/(public)/stats/geo/[...slug]/page.tsx
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { sbServer } from "@/lib/supabase/server";
import { ik } from "@/lib/imagekit";
import BarList from "@/components/stats/BarList";
import { EmptyState } from "@/components/ui";

export const revalidate = 900;

export async function generateMetadata({ params }: any) {
  const { slug } = await params;
  const parts = slug.map(decodeURIComponent);
  return {
    title: `شهداء ${parts[parts.length - 1]}`,
    description: `توثيق شهداء ${parts.join(" – ")} على منصة خالدون.`,
  };
}

export default async function GeoPage({ params }: any) {
  const { slug } = await params;
  const [gov, dist, sub] = slug.map(decodeURIComponent);
  if (!gov) notFound();

  const sb = await sbServer();
  let query = sb.from("martyrs")
    .select("id,slug,full_name,family_name,main_image,birth_district,birth_sub_district,front,death_date")
    .eq("status", "published").eq("birth_governorate", gov);
  if (dist) query = query.eq("birth_district", dist);
  if (sub)  query = query.eq("birth_sub_district", sub);

  const { data: rows } = await query.order("death_date", { ascending: false });

  const level = sub ? "sub_district" : dist ? "sub_district" : "district";
  const parent = sub ? null : dist ?? gov;
  const { data: children } = parent
    ? await sb.rpc("stats_drilldown", { level, parent })
    : { data: [] };

  const crumbs = [
    { l: "الإحصاءات", h: "/stats" },
    { l: gov, h: `/stats/geo/${encodeURIComponent(gov)}` },
    dist && { l: dist, h: `/stats/geo/${encodeURIComponent(gov)}/${encodeURIComponent(dist)}` },
    sub && { l: sub, h: "#" },
  ].filter(Boolean) as { l: string; h: string }[];

  return (
    <main className="mx-auto max-w-7xl space-y-10 px-5 py-12">
      <nav className="flex flex-wrap items-center gap-2 text-xs">
        {crumbs.map((c, i) => (
          <span key={i} className="flex items-center gap-2">
            <Link href={c.h}
              className={i === crumbs.length - 1
                ? "rounded-full bg-gold-500 px-3 py-1.5 font-bold text-night-950"
                : "rounded-full border border-gold-500/30 px-3 py-1.5 text-gold-200/70"}>
              {c.l}
            </Link>
            {i < crumbs.length - 1 && <span className="text-gold-500/40">‹</span>}
          </span>
        ))}
      </nav>

      <header>
        <h1 className="font-display text-4xl text-gold-300">
          شهداء {sub ?? dist ?? gov}
        </h1>
        <p className="mt-2 text-sm text-emerald-400 tabular-nums">
          {(rows?.length ?? 0).toLocaleString("ar-EG")} شهيداً موثّقاً
        </p>
      </header>

   {!!children?.length && (
  <BarList
    title={sub ? "" : dist ? "العزل" : "المديريات"}
    rows={children}
    baseUrl={dist
      ? `/stats/geo/${encodeURIComponent(gov)}/${encodeURIComponent(dist)}`
      : `/stats/geo/${encodeURIComponent(gov)}`}
  />
)}


      {rows?.length ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {rows.map(m => (
            <Link key={m.id} href={`/martyrs/${m.slug}`}
              className="group relative block aspect-[3/4] overflow-hidden rounded-2xl
                         border border-gold-500/15 hover:border-gold-500/60">
              <Image src={ik(m.main_image, { w: 380, h: 500 })} alt={m.full_name} fill
                     sizes="16vw"
                     className="object-cover grayscale transition duration-700
                                group-hover:scale-[1.08] group-hover:grayscale-0" />
              <div className="absolute inset-0 bg-gradient-to-t from-night-950 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-3">
                <p className="line-clamp-2 text-[13px] font-bold text-gold-200">{m.full_name}</p>
                <p className="mt-0.5 text-[10px] text-gold-500/85">
                  {m.birth_sub_district ?? m.birth_district}
                </p>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState title="لا يوجد شهداء موثّقون في هذا النطاق بعد"
          action={{ href: "/contribute", label: "ساهم بالتوثيق" }} />
      )}
    </main>
  );
}
