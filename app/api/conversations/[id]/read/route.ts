import { apiError, apiSuccess } from "@/lib/api/response";
import {
  getMessagingActor,
  messagingFailure,
} from "@/features/messaging/services/api";
import { markConversationRead } from "@/features/messaging/services/messaging-service";
export async function PATCH(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const actor = await getMessagingActor();
  if (!actor) return apiError("UNAUTHORIZED", "Authentication required", 401);
  try {
    return apiSuccess(await markConversationRead(actor.id, (await params).id));
  } catch (error) {
    return messagingFailure(error);
  }
}
