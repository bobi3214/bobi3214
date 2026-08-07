import { requireVerifiedUser } from "@/lib/auth/current-user";
import { listStayRequests } from "../services/stay-request-service";
import { RequestCard, RequestEmptyState } from "./request-card";

export async function RequestListPage({
  scope,
}: {
  scope: "sent" | "received" | "all";
}) {
  const user = await requireVerifiedUser(
    `/dashboard/requests/${scope === "all" ? "" : scope}`,
  );
  const data = await listStayRequests(user.id, user.role, {
    page: 1,
    pageSize: 24,
    scope,
  });
  return (
    <main className="mx-auto grid max-w-5xl gap-6 px-5 py-10">
      <header>
        <p className="text-primary text-sm font-semibold">Stay requests</p>
        <h1 className="font-display text-4xl font-semibold">
          {scope === "received"
            ? "Incoming requests"
            : scope === "sent"
              ? "Sent requests"
              : "Request history"}
        </h1>
      </header>
      {data.items.length ? (
        <div className="grid gap-5">
          {data.items.map((request) => (
            <RequestCard
              key={request.id}
              request={request}
              viewerId={user.id}
            />
          ))}
        </div>
      ) : (
        <RequestEmptyState received={scope === "received"} />
      )}
    </main>
  );
}
