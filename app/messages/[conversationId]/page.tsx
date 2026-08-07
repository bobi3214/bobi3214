import { ChatScreen } from "@/features/messaging/components/chat-screen";
import { requireVerifiedUser } from "@/lib/auth/current-user";
export default async function Page({
  params,
}: {
  params: Promise<{ conversationId: string }>;
}) {
  const user = await requireVerifiedUser("/messages");
  return (
    <ChatScreen
      conversationId={(await params).conversationId}
      userId={user.id}
    />
  );
}
