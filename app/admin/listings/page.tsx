import { AdminCollection } from "@/features/admin/components/admin-collection";
export default function Page() {
  return <AdminCollection kind="listings" title="Listings" detail={true} />;
}
