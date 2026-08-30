import { AdminCollection } from "@/features/admin/components/admin-collection";
export default function Page() {
  return (
    <AdminCollection
      kind="host-applications"
      title="Host applications"
      detail={true}
    />
  );
}
