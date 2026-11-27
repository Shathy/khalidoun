// app/(public)/card/[slug]/page.tsx
import { notFound } from "next/navigation";
import { sbServer } from "@/lib/supabase/server";
import CardStudio from "./CardStudio";

export const revalidate = 600;

export default async function CardPage({ params }: any) {
  const { slug } = await params;
  
  // 1. فك تشفير النص العربي
  const decodedSlug = decodeURIComponent(slug);

  const sb = await sbServer();
  const { data } = await sb
    .from("martyrs")
    .select("*")
    .eq("slug", decodedSlug) // 2. الاستعلام باستخدام الاسم المفكوك تشفيره
    .eq("status", "published")
    .maybeSingle();

  if (!data) notFound();

  return <CardStudio m={data} />;
}
