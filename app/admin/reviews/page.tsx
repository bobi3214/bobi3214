import { AdminCollection } from "@/features/admin/components/admin-collection";
export default function Page() {
  return <AdminCollection kind="reviews" title="Reviews" detail={true} />;
}
