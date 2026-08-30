import { AdminCollection } from "@/features/admin/components/admin-collection";
export default function Page() {
  return <AdminCollection kind="audit-log" title="Audit log" detail={false} />;
}
