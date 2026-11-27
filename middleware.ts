// middleware.ts
import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();

  const sb = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll: (c) => c.forEach(({ name, value, options }) =>
          res.cookies.set(name, value, options)),
      },
    }
  );

  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.redirect(new URL("/login", req.url));

  const { data: p } = await sb.from("profiles").select("role").eq("id", user.id).single();
  if (!p || !["editor", "admin"].includes(p.role))
    return NextResponse.redirect(new URL("/", req.url));

  return res;
}

export const config = { matcher: ["/admin/:path*"] };
