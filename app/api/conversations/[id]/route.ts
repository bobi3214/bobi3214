import { apiError, apiSuccess } from "@/lib/api/response";
import {
  getMessagingActor,
  messagingFailure,
} from "@/features/messaging/services/api";
import { getConversation } from "@/features/messaging/services/messaging-service";
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const actor = await getMessagingActor();
  if (!actor) return apiError("UNAUTHORIZED", "Authentication required", 401);
  try {
    const conversation = await getConversation(actor.id, (await params).id);
    return conversation
      ? apiSuccess(conversation)
      : apiError("NOT_FOUND", "Conversation not found", 404);
  } catch (error) {
    return messagingFailure(error);
  }
}
