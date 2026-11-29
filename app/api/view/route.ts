// app/api/view/route.ts
import { NextResponse } from "next/server";
import { sbAdmin, visitorHash } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * عدّاد مشاهدات صامت — لا يُظهر خطأً للزائر إطلاقاً.
 * منع النفخ يتم في جدول page_views (شهيد + زائر + يوم).
 */
export async function POST(req: Request) {
  let slug = "";
  try {
    const body = await req.json();
    slug = decodeURIComponent(String(body?.slug ?? "")).trim();
  } catch {
    return NextResponse.json({ views: 0 });
  }

  // تحقق شكلي: عربي/لاتيني/أرقام/شرطات فقط
  if (!slug || slug.length > 200 || !/^[\u0621-\u064Aa-z0-9-]+$/i.test(slug)) {
    return NextResponse.json({ views: 0 });
  }

  const { data, error } = await sbAdmin.rpc("increment_views", {
    p_slug: slug,
    p_ip_hash: visitorHash(req),
  });

  if (error) {
    console.error("[view]", error.message);
    return NextResponse.json({ views: 0 });
  }

  return NextResponse.json(
    { views: data ?? 0 },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function GET() {
  return NextResponse.json({ ok: false }, { status: 405 });
}
