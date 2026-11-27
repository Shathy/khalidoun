// lib/supabase/server.ts
import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/lib/types";

/**
 * عميل خادمي يحترم RLS ويقرأ جلسة المستخدم الحالي.
 * ⚠️ التصحيح: setAll كانت فارغة فلا تُحفَّظ الجلسة المُجدَّدة.
 */
export async function sbServer() {
  const store = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => store.getAll(),
        setAll(list) {
          try {
            list.forEach(({ name, value, options }) =>
              store.set(name, value, options));
          } catch {
            // مُتوقَّع داخل Server Components — الـ middleware يتكفّل بالتجديد
          }
        },
      },
    }
  );
}

/** للصفحات الثابتة (ISR/SSG) حيث لا وجود لكوكيز إطلاقاً */
export function sbStatic() {
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => [], setAll: () => {} } }
  );
}

/** المستخدم الحالي مع دوره — لحماية صفحات الإدارة */
export async function currentStaff() {
  const sb = await sbServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return null;

  const { data: profile } = await sb
    .from("profiles").select("role, name").eq("id", user.id).single();

  if (!profile || !["editor", "admin"].includes(profile.role)) return null;
  return { id: user.id, email: user.email!, ...profile };
}
