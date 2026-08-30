import { apiError, apiSuccess } from "@/lib/api/response";
import { isSameOrigin } from "@/lib/security/request";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { validateListingImage } from "@/features/listings/services/uploads";
import {
  getMessagingActor,
  messagingFailure,
} from "@/features/messaging/services/api";
import {
  requireMembership,
  sendMessage,
} from "@/features/messaging/services/messaging-service";
import { saveMessageImage } from "@/lib/storage/local";
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isSameOrigin(request))
    return apiError("INVALID_ORIGIN", "Request origin is not allowed", 403);
  const actor = await getMessagingActor();
  if (!actor) return apiError("UNAUTHORIZED", "Authentication required", 401);
  const conversationId = (await params).id;
  if (!checkRateLimit(`message:image:${actor.id}`, 10, 60_000).allowed)
    return apiError(
      "RATE_LIMITED",
      "Please wait before uploading another image",
      429,
    );
  try {
    await requireMembership(actor.id, conversationId);
    const file = (await request.formData()).get("file");
    if (!(file instanceof File))
      return apiError("FILE_REQUIRED", "Choose an image", 400);
    await validateListingImage(file);
    const key = await saveMessageImage(file);
    return apiSuccess(
      await sendMessage(actor.id, conversationId, {
        type: "IMAGE",
        imageKey: key,
      }),
      201,
    );
  } catch (error) {
    if (
      error instanceof Error &&
      [
        "UNSUPPORTED_IMAGE",
        "INVALID_IMAGE_CONTENT",
        "IMAGE_TOO_LARGE",
      ].includes(error.message)
    )
      return apiError(
        error.message,
        "Image must be a valid JPEG, PNG, or WebP under 10 MB",
        error.message === "IMAGE_TOO_LARGE" ? 413 : 422,
      );
    return messagingFailure(error);
  }
}
