import { detail } from "@/features/admin/services/admin-service";
import { AdminReviewActions } from "@/features/host-applications/components/admin-review-actions";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const record = (await detail("host-applications", id)) as unknown as {
    user: { name: string | null; email: string };
    province: string | null;
    district: string | null;
    motivation: string | null;
  };
  return (
    <section>
      <p className="text-primary font-semibold">Administration</p>
      <h1 className="font-display text-3xl font-semibold">Host application</h1>
      <div className="bg-card mt-6 rounded-2xl border p-5">
        <h2 className="text-xl font-semibold">
          {record.user.name ?? record.user.email}
        </h2>
        <p>
          {record.province}, {record.district}
        </p>
        <p className="mt-4 whitespace-pre-wrap">{record.motivation}</p>
      </div>
      <div className="mt-6">
        <AdminReviewActions id={id} />
      </div>
    </section>
  );
}
