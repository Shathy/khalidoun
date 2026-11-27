// lib/supabase/client.ts
"use client";
import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/lib/types";

let cached: ReturnType<typeof createBrowserClient<Database>> | null = null;

/**
 * عميل المتصفح — يحترم RLS ويقرأ جلسة المستخدم من الكوكيز.
 * مُخزَّن (singleton) لتفادي إنشاء اتصال جديد مع كل رسم.
 */
export function supabase() {
  if (cached) return cached;

  cached = createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: { persistSession: true, autoRefreshToken: true },
      global: { headers: { "x-app": "khaledoun-web" } },
    }
  );

  return cached;
}

/** تسجيل الخروج وتنظيف الذاكرة المؤقتة */
export async function signOut() {
  await supabase().auth.signOut();
  cached = null;
}
