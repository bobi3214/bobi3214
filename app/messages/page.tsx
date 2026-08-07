import { ConversationList } from "@/features/messaging/components/conversation-list";
import { requireVerifiedUser } from "@/lib/auth/current-user";
export default async function Page() {
  await requireVerifiedUser("/messages");
  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <p className="text-primary font-semibold">Community conversations</p>
      <h1 className="font-display mt-1 mb-7 text-4xl font-semibold">
        Messages
      </h1>
      <ConversationList />
    </main>
  );
}
