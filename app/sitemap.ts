// app/sitemap.ts
import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";

const sb = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL!;
  const { data } = await sb.rpc("published_slugs");

  const statics: MetadataRoute.Sitemap = [
    { url: base, priority: 1, changeFrequency: "daily" },
    { url: `${base}/martyrs`, priority: 0.9, changeFrequency: "daily" },
    { url: `${base}/stats`, priority: 0.8, changeFrequency: "weekly" },
    { url: `${base}/search`, priority: 0.6 },
    { url: `${base}/contribute`, priority: 0.5 },
  ];

  const pages: MetadataRoute.Sitemap = (data ?? []).map((m: any) => ({
    url: `${base}/martyrs/${m.slug}`,
    lastModified: new Date(m.updated_at),
    changeFrequency: "monthly" as const,
    priority: 0.85,
  }));

  return [...statics, ...pages];
}
