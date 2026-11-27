// lib/supabase/admin.ts
import "server-only";                 // 🛡️ يمنع استيراده في المتصفح — يفشل البناء فوراً
import { createClient } from "@supabase/supabase-js";
import { createHash } from "crypto";
import type { Database } from "@/lib/types";

if (!process.env.SUPABASE_SERVICE_ROLE_KEY)
  throw new Error("SUPABASE_SERVICE_ROLE_KEY مفقود — أضفه في متغيرات البيئة");

/**
 * يتجاوز RLS بالكامل. لا يُستخدم إلا في مسارات API الموثوقة:
 * الشموع، الشهادات، المساهمات، عدّاد المشاهدات.
 */
export const sbAdmin = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: { autoRefreshToken: false, persistSession: false },
    global: { headers: { "x-app": "khaledoun-server" } },
  }
);

/** بصمة زائر ثابتة يومياً وغير قابلة للعكس */
export function visitorHash(req: Request): string {
  const h = req.headers;
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim()
          ?? h.get("x-real-ip") ?? "0.0.0.0";
  const ua = h.get("user-agent") ?? "";
  return createHash("sha256")
    .update(`${ip}|${ua}|${process.env.CANDLE_IP_SALT}`)
    .digest("hex");
}

/** حارس بسيط ضد الطلبات الخارجية المزيّفة */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;                       // طلبات same-origin قد لا ترسل Origin
  return origin === process.env.NEXT_PUBLIC_SITE_URL;
}
