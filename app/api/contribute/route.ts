// app/api/contribute/route.ts
import { NextResponse } from "next/server";
import { sbAdmin, visitorHash, sameOrigin } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const REASONS: Record<string, string> = {
  incomplete:   "يرجى تعبئة اسم الشهيد واسمك على الأقل.",
  rate_limited: "أرسلت عدة مساهمات خلال الساعة الماضية — انتظر قليلاً.",
  bad_input:    "البيانات المرسلة غير صحيحة.",
  bad_image:    "رابط الصورة غير صالح.",
  server:       "تعذّر الإرسال حالياً — حاول لاحقاً.",
};

/** الحقول المسموح بها فقط — يمنع حقن مفاتيح غير متوقعة */
const ALLOWED = [
  "martyr_name", "family_name", "governorate", "district",
  "death_date", "front", "details",
  "image_url", "image_file_id",
  "sender_name", "sender_phone", "relation",
] as const;

const LIMITS: Record<string, number> = {
  martyr_name: 120, family_name: 80, governorate: 60, district: 60,
  front: 80, details: 5000, sender_name: 80, sender_phone: 25,
  relation: 60, image_url: 500, image_file_id: 80,
};

const fail = (reason: string, status = 400) =>
  NextResponse.json(
    { ok: false, reason, message: REASONS[reason] ?? REASONS.server },
    { status }
  );

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("bad_input", 403);

  let body: any;
  try { body = await req.json(); } catch { return fail("bad_input"); }

  if (body.website) return NextResponse.json({ ok: true });   // 🍯 مصيدة

  // 🧹 تنظيف وتقليم الحمولة
  const payload: Record<string, string | null> = {};
  for (const key of ALLOWED) {
    const raw = body[key];
    if (raw === undefined || raw === null || raw === "") { payload[key] = null; continue; }
    payload[key] = String(raw).trim().slice(0, LIMITS[key] ?? 200);
  }

  if ((payload.martyr_name?.length ?? 0) < 5) return fail("incomplete");
  if ((payload.sender_name?.length ?? 0) < 3) return fail("incomplete");

  if (payload.death_date && !/^\d{4}-\d{2}-\d{2}$/.test(payload.death_date))
    payload.death_date = null;

  // 🖼️ الصورة من ImageKit حصراً
  const ikBase = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT ?? "";
  if (payload.image_url && !payload.image_url.startsWith(ikBase))
    return fail("bad_image");

  // 🚫 تعقيم الروابط الدعائية
  if (payload.details)
    payload.details = payload.details.replace(
      /(https?:\/\/\S+|www\.\S+|t\.me\/\S+)/gi, "[رابط محذوف]"
    );

  try {
    const { data, error } = await sbAdmin.rpc("submit_contribution", {
      payload,
      p_ip_hash: visitorHash(req),
    });

    if (error) {
      // طباعة تفاصيل الخطأ بشكل صريح في التيرمنال بدون إطلاق unhandledRejection
      console.log("=== SUPABASE RPC ERROR ===");
      console.log("Message:", error.message);
      console.log("Details:", error.details);
      console.log("Hint:", error.hint);
      console.log("Code:", error.code);
      console.log("==========================");
      
      return fail("server", 500);
    }

    const r = data as { ok: boolean; reason?: string };

    if (!r?.ok)
      return NextResponse.json(
        { ok: false, reason: r?.reason ?? "server",
          message: REASONS[r?.reason ?? "server"] },
        { status: r?.reason === "rate_limited" ? 429 : 400 }
      );

    return NextResponse.json({
      ok: true,
      message: "🌿 وصلتنا مساهمتك — سيراجعها الفريق ويتحقق من المصدر الرسمي.",
    });

  } catch (err: any) {
    console.log("=== CONTRIBUTE UNHANDLED EXCEPTION ===");
    console.log(err?.stack || String(err));
    console.log("======================================");
    
    return fail("server", 500);
  }
}

export async function GET() {
  return NextResponse.json({ ok: false }, { status: 405 });
}
