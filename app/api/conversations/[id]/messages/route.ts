import { apiError, apiSuccess } from "@/lib/api/response";
import { checkRateLimit } from "@/lib/security/rate-limit";
import {
  messagePageSchema,
  messageSchema,
} from "@/features/messaging/schemas/messaging";
import {
  getMessagingActor,
  messagingFailure,
} from "@/features/messaging/services/api";
import {
  listMessages,
  sendMessage,
} from "@/features/messaging/services/messaging-service";
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const actor = await getMessagingActor();
  if (!actor) return apiError("UNAUTHORIZED", "Authentication required", 401);
  const parsed = messagePageSchema.safeParse(
    Object.fromEntries(new URL(request.url).searchParams),
  );
  if (!parsed.success)
    return apiError(
      "VALIDATION_ERROR",
      "Invalid pagination",
      422,
      parsed.error.flatten(),
    );
  try {
    const page = await listMessages(
      actor.id,
      (await params).id,
      parsed.data.cursor,
      parsed.data.limit,
    );
    return Response.json({
      success: true,
      data: page.data,
      meta: { nextCursor: page.nextCursor },
    });
  } catch (error) {
    return messagingFailure(error);
  }
}
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const actor = await getMessagingActor();
  if (!actor) return apiError("UNAUTHORIZED", "Authentication required", 401);
  if (!checkRateLimit(`message:send:${actor.id}`, 60, 60_000).allowed)
    return apiError(
      "RATE_LIMITED",
      "You are sending messages too quickly",
      429,
    );
  const parsed = messageSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return apiError(
      "VALIDATION_ERROR",
      "Invalid message",
      422,
      parsed.error.flatten(),
    );
  try {
    return apiSuccess(
      await sendMessage(actor.id, (await params).id, parsed.data),
      201,
    );
  } catch (error) {
    return messagingFailure(error);
  }
}
