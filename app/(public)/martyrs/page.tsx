// app/(public)/martyrs/page.tsx
import type { Metadata } from "next";
import { sbServer } from "@/lib/supabase/server";
import MartyrWall from "@/components/wall/MartyrWall";

export const revalidate = 600;

export const metadata: Metadata = {
  title: "جدارية الشهداء",
  description: "جدارٌ رقميٌّ يضمّ وجوه الشهداء وأسماءهم، مع تصفية فورية بالمحافظة والجبهة والوحدة وسنة الاستشهاد.",
  alternates: { canonical: "/martyrs" },
};

export default async function MartyrsPage({ searchParams }: any) {
  const sp = await searchParams;
  const sb = await sbServer();
  const { data: facets } = await sb.rpc("martyr_facets");

  return (
    <>
      <header className="border-b border-gold-500/12 px-5 py-14 text-center">
        <h1 className="font-display text-5xl text-gold-300 md:text-6xl">جدارية الشهداء</h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-loose text-gold-200/55">
          كل وجهٍ هنا حكاية، وكل اسمٍ عهدٌ لم يُخلَف. تصفّح، وابحث، وأضئ شمعة.
        </p>
      </header>

      <MartyrWall
        facets={facets ?? { govs: [], fronts: [], units: [], years: [] }}
        initialFilters={{
          q: sp?.q ?? "",
          gov: sp?.gov ?? null,
          front: sp?.front ?? null,
          unit: sp?.unit ?? null,
          year: sp?.year ? Number(sp.year) : null,
        }}
      />
    </>
  );
}
