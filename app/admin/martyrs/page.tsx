// app/admin/martyrs/page.tsx
import MartyrsTable from "./MartyrsTable";

export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: any) {
  const sp = await searchParams;
  return <MartyrsTable initialStatus={sp?.status ?? "all"} />;
}
