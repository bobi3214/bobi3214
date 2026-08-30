import { detail } from "@/features/admin/services/admin-service";
import { ModerationForm } from "@/features/admin/components/moderation-form";
const config = {
  users: ["SUSPEND", "UNSUSPEND"],
  listings: ["HIDE", "RESTORE", "REMOVE"],
  reviews: ["HIDE", "RESTORE", "REMOVE"],
  reports: ["UNDER_REVIEW", "RESOLVE", "DISMISS"],
  verifications: ["APPROVE", "REJECT"],
} as const;
export async function AdminDetail({
  kind,
  id,
}: {
  kind: keyof typeof config;
  id: string;
}) {
  const record = await detail(kind, id);
  return (
    <section>
      <p className="text-primary font-semibold">Administration</p>
      <h1 className="font-display text-3xl font-semibold capitalize">
        {kind.replaceAll("-", " ")} review
      </h1>
      <dl className="bg-card mt-6 grid gap-3 rounded-2xl border p-5">
        {Object.entries(record as object)
          .filter(
            ([k, v]) =>
              ![
                "passwordHash",
                "privateFeedback",
                "evidenceStorageKey",
              ].includes(k) &&
              v !== null &&
              typeof v !== "object",
          )
          .map(([k, v]) => (
            <div key={k} className="grid gap-1 sm:grid-cols-[180px_1fr]">
              <dt className="text-muted-foreground text-sm capitalize">
                {k.replaceAll(/([A-Z])/g, " $1")}
              </dt>
              <dd className="break-words">{String(v)}</dd>
            </div>
          ))}
      </dl>
      <ModerationForm kind={kind} id={id} actions={[...config[kind]]} />
    </section>
  );
}
