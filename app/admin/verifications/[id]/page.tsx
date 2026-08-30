import { AdminDetail } from "@/features/admin/components/admin-detail";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AdminDetail kind="verifications" id={id} />;
}
