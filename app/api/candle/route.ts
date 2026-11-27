// app/api/candle/route.ts — النسخة النهائية بعد التبسيط
import { NextResponse } from "next/server";
import { sbAdmin, visitorHash, sameOrigin } from "@/lib/supabase/admin";

export async function POST(req: Request) {
  if (!sameOrigin(req))
    return NextResponse.json({ ok: false }, { status: 403 });

  const { martyrId } = await req.json();
  if (!Number.isInteger(martyrId))
    return NextResponse.json({ ok: false, reason: "bad_input" }, { status: 400 });

  const { data, error } = await sbAdmin.rpc("light_candle", {
    p_martyr_id: martyrId,
    p_ip_hash: visitorHash(req),
  });

  if (error) return NextResponse.json({ ok: false }, { status: 500 });
  return NextResponse.json(data);
}
