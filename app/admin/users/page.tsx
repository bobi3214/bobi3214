import { AdminCollection } from "@/features/admin/components/admin-collection";
export default function Page() {
  return <AdminCollection kind="users" title="Users" detail={true} />;
}
