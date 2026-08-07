import { apiError, apiSuccess } from "@/lib/api/response";
import { editMessageSchema } from "@/features/messaging/schemas/messaging";
import {
  getMessagingActor,
  messagingFailure,
} from "@/features/messaging/services/api";
import {
  deleteMessage,
  editMessage,
} from "@/features/messaging/services/messaging-service";
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ messageId: string }> },
) {
  const actor = await getMessagingActor();
  if (!actor) return apiError("UNAUTHORIZED", "Authentication required", 401);
  const parsed = editMessageSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return apiError(
      "VALIDATION_ERROR",
      "Invalid message text",
      422,
      parsed.error.flatten(),
    );
  try {
    return apiSuccess(
      await editMessage(
        actor.id,
        (await params).messageId,
        parsed.data.content,
      ),
    );
  } catch (error) {
    return messagingFailure(error);
  }
}
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ messageId: string }> },
) {
  const actor = await getMessagingActor();
  if (!actor) return apiError("UNAUTHORIZED", "Authentication required", 401);
  try {
    return apiSuccess(await deleteMessage(actor.id, (await params).messageId));
  } catch (error) {
    return messagingFailure(error);
  }
}
