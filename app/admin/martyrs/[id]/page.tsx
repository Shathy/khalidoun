// app/admin/martyrs/[id]/page.tsx
import { notFound } from "next/navigation";
import { sbServer } from "@/lib/supabase/server";
import MartyrForm from "./MartyrForm";
export default async function EditMartyr({ params }: any) {
  const { id } = await params;
  if (id === "new") return <MartyrForm initial={null} />;

  // فك تشفير النص العربي في حال كان الـ id يحمل اسمًا باللغة العربية
  const decodedId = decodeURIComponent(id);

  const sb = await sbServer();
  
  // إذا كان الحقل في Supabase هو slug أو id نصي
  const { data } = await sb.from("martyrs").select("*").eq("id", decodedId).single();

  // أما إذا كان الحقل في Supabase رقميًا، تأكد أولاً أنه رقم صحيح
  // const numericId = Number(decodedId);
  // if (isNaN(numericId)) notFound();
  // const { data } = await sb.from("martyrs").select("*").eq("id", numericId).single();

  if (!data) notFound();

  return <MartyrForm initial={data} />;
}
