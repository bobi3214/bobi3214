import { apiError, apiSuccess } from "@/lib/api/response";
import { checkRateLimit } from "@/lib/security/rate-limit";
import {
  conversationQuerySchema,
  createConversationSchema,
} from "@/features/messaging/schemas/messaging";
import {
  getMessagingActor,
  messagingFailure,
} from "@/features/messaging/services/api";
import {
  createConversation,
  listConversations,
} from "@/features/messaging/services/messaging-service";
export async function GET(request: Request) {
  const actor = await getMessagingActor();
  if (!actor) return apiError("UNAUTHORIZED", "Authentication required", 401);
  const parsed = conversationQuerySchema.safeParse(
    Object.fromEntries(new URL(request.url).searchParams),
  );
  if (!parsed.success)
    return apiError(
      "VALIDATION_ERROR",
      "Invalid search",
      422,
      parsed.error.flatten(),
    );
  try {
    return apiSuccess(await listConversations(actor.id, parsed.data.q));
  } catch (error) {
    return messagingFailure(error);
  }
}
export async function POST(request: Request) {
  const actor = await getMessagingActor();
  if (!actor) return apiError("UNAUTHORIZED", "Authentication required", 401);
  if (!checkRateLimit(`conversation:create:${actor.id}`, 20, 60_000).allowed)
    return apiError(
      "RATE_LIMITED",
      "Please wait before starting another conversation",
      429,
    );
  const parsed = createConversationSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return apiError(
      "VALIDATION_ERROR",
      "Invalid conversation details",
      422,
      parsed.error.flatten(),
    );
  try {
    return apiSuccess(await createConversation(actor.id, parsed.data), 201);
  } catch (error) {
    return messagingFailure(error);
  }
}
