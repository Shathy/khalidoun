// app/admin/martyrs/[id]/page.tsx
import { notFound } from "next/navigation";
import { sbServer } from "@/lib/supabase/server";
import MartyrForm from "./MartyrForm";

export default async function EditMartyr({ params }: any) {
  const { id } = await params;
  if (id === "new") return <MartyrForm initial={null} />;

  const decodedId = decodeURIComponent(id);
  const numericId = Number(decodedId);
  if (Number.isNaN(numericId)) notFound();

  const sb = await sbServer();
  const { data } = await sb.from("martyrs").select("*").eq("id", numericId).single();

  if (!data) notFound();

  return <MartyrForm initial={data} />;
}
