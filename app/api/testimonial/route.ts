// app/api/testimonial/route.ts
import { NextResponse } from "next/server";
import { sbAdmin, visitorHash, sameOrigin } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const REASONS: Record<string, string> = {
  not_found:         "الشهيد غير موجود أو غير منشور.",
  bad_author:        "يرجى كتابة اسمك كاملاً (3 أحرف على الأقل).",
  bad_length:        "نص الشهادة يجب أن يكون بين 25 و1500 حرفاً.",
  links_not_allowed: "لا يُسمح بإدراج روابط داخل الشهادات.",
  rate_limited:      "أرسلت عدة شهادات خلال الساعة الماضية — انتظر قليلاً.",
  duplicate:         "هذه الشهادة مُرسلة مسبقاً.",
  bad_input:         "البيانات المرسلة غير صحيحة.",
  server:            "تعذّر الإرسال حالياً — حاول لاحقاً.",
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

  // 🍯 مصيدة البوتات — رد نجاح كاذب
  if (body.website) return NextResponse.json({ ok: true });

  const martyrId = Number(body.martyrId);
  const author   = String(body.author_name ?? "").trim();
  const relation = String(body.relation ?? "").trim();
  const content  = String(body.content ?? "").trim();

  if (!Number.isInteger(martyrId) || martyrId <= 0) return fail("bad_input");
  if (author.length < 3 || author.length > 80)      return fail("bad_author");
  if (content.length < 25 || content.length > 1500) return fail("bad_length");

  const { data, error } = await sbAdmin.rpc("submit_testimonial", {
    p_martyr_id: martyrId,
    p_author: author,
    p_relation: relation || null,
    p_content: content,
    p_ip_hash: visitorHash(req),
  });

  if (error) {
    console.error("[testimonial]", error.message);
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
    message: "🌿 شكراً لك. ستُنشر شهادتك بعد مراجعة المشرف.",
  });
}

export async function GET() {
  return NextResponse.json({ ok: false }, { status: 405 });
}
