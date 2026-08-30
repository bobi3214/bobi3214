import Link from "next/link";
import { collection } from "../services/admin-service";
type Row = {
  id: string;
  name?: string | null;
  title?: string;
  email?: string;
  city?: string;
  reason?: string;
  status?: string;
  visibility?: string;
  type?: string;
  createdAt?: Date | string;
  submittedAt?: Date | string;
  user?: { name?: string | null; email?: string };
  reporter?: { email?: string };
  listing?: { title?: string };
};
export async function AdminCollection({
  kind,
  title,
  detail = true,
}: {
  kind: string;
  title: string;
  detail?: boolean;
}) {
  const rows = (await collection(kind)) as unknown as Row[];
  return (
    <section>
      <div className="flex items-end justify-between">
        <div>
          <p className="text-primary font-semibold">Administration</p>
          <h1 className="font-display mt-1 text-3xl font-semibold">{title}</h1>
        </div>
        <span className="bg-muted rounded-full px-3 py-1 text-sm">
          {rows.length} records
        </span>
      </div>
      <div className="bg-card mt-6 overflow-x-auto rounded-2xl border">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted/50 border-b">
            <tr>
              <th className="p-4">Record</th>
              <th className="p-4">Status / type</th>
              <th className="p-4">Created</th>
              <th className="p-4">Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b last:border-0">
                <td className="p-4">
                  <p className="font-semibold">
                    {row.name ??
                      row.title ??
                      row.user?.name ??
                      row.user?.email ??
                      row.reason ??
                      row.id}
                  </p>
                  <p className="text-muted-foreground">
                    {row.email ??
                      row.city ??
                      row.user?.email ??
                      row.reporter?.email ??
                      row.listing?.title ??
                      row.id}
                  </p>
                </td>
                <td className="p-4">
                  {row.status ?? row.visibility ?? row.type ?? "—"}
                </td>
                <td className="p-4">
                  {new Date(
                    row.createdAt ?? row.submittedAt ?? 0,
                  ).toLocaleDateString()}
                </td>
                <td className="p-4">
                  {detail && !["trips", "audit-log"].includes(kind) ? (
                    <Link
                      className="text-primary underline"
                      href={`/admin/${kind}/${row.id}`}
                    >
                      Review
                    </Link>
                  ) : (
                    "Read only"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && (
          <p className="text-muted-foreground p-6">No records found.</p>
        )}
      </div>
    </section>
  );
}
