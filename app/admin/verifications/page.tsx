import { AdminCollection } from "@/features/admin/components/admin-collection";
export default function Page() {
  return (
    <AdminCollection kind="verifications" title="Verifications" detail={true} />
  );
}
