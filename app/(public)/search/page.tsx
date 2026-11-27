// app/(public)/search/page.tsx
import type { Metadata } from "next";
import { sbServer } from "@/lib/supabase/server";
import MartyrWall from "@/components/wall/MartyrWall";

export const metadata: Metadata = {
  title: "البحث الشامل",
  description: "ابحث في أسماء الشهداء وألقابهم وعزلهم ومديرياتهم وجبهاتهم ووحداتهم وسيرهم.",
};

export default async function SearchPage({ searchParams }: any) {
  const sp = await searchParams;
  const sb = await sbServer();
  const { data: facets } = await sb.rpc("martyr_facets");

  return (
    <>
      <header className="px-5 py-12 text-center">
        <h1 className="font-display text-4xl text-gold-300">🔍 البحث الشامل</h1>
        <p className="mx-auto mt-3 max-w-xl text-xs leading-loose text-gold-200/50">
          يتجاوز البحث الأخطاء الشكلية في الكتابة العربية — الهمزات (أ/إ/ا)،
          والتاء المربوطة (ة/ه)، والألف المقصورة (ى/ي)، والتشكيل.
        </p>
      </header>

      <MartyrWall
        facets={facets ?? { govs: [], fronts: [], units: [], years: [] }}
        initialFilters={{ q: sp?.q ?? "", gov: null, front: null, unit: null, year: null }}
      />
    </>
  );
}
