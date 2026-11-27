// app/admin/layout.tsx
import Link from "next/link";
import { redirect } from "next/navigation";
import { currentStaff } from "@/lib/supabase/server";
import { sbServer } from "@/lib/supabase/server";
import AdminShell from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "لوحة الإدارة | خالِدون",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // 🛡️ طبقة حماية ثانية بعد الـ middleware
  const staff = await currentStaff();
  if (!staff) redirect("/login");

  // 🔔 شارات المهام المعلّقة
  const sb = await sbServer();
  const [testi, contrib, drafts] = await Promise.all([
    sb.from("martyr_testimonials").select("*", { count: "exact", head: true })
      .eq("is_approved", false),
    sb.from("contributions").select("*", { count: "exact", head: true })
      .eq("status", "new"),
    sb.from("martyrs").select("*", { count: "exact", head: true })
      .in("status", ["draft", "review"]),
  ]);

  return (
    <AdminShell
      staff={{ name: staff.name ?? staff.email, role: staff.role }}
      badges={{
        testimonials: testi.count ?? 0,
        contributions: contrib.count ?? 0,
        martyrs: drafts.count ?? 0,
      }}
    >
      {children}
    </AdminShell>
  );
}
