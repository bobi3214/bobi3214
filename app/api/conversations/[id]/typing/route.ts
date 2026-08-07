import { apiError, apiSuccess } from "@/lib/api/response";
import { typingSchema } from "@/features/messaging/schemas/messaging";
import {
  getMessagingActor,
  messagingFailure,
} from "@/features/messaging/services/api";
import { requireMembership } from "@/features/messaging/services/messaging-service";
import { emitTyping } from "@/lib/socket/hub";
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const actor = await getMessagingActor();
  if (!actor) return apiError("UNAUTHORIZED", "Authentication required", 401);
  const parsed = typingSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return apiError("VALIDATION_ERROR", "Invalid typing state", 422);
  const conversationId = (await params).id;
  try {
    await requireMembership(actor.id, conversationId);
    emitTyping(conversationId, actor.id, parsed.data.typing);
    return apiSuccess({ typing: parsed.data.typing });
  } catch (error) {
    return messagingFailure(error);
  }
}
