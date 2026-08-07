import { apiError } from "@/lib/api/response";
import { getCurrentUser } from "@/lib/auth/current-user";
import { MessagingError } from "./messaging-service";
export const getMessagingActor = () => getCurrentUser();
export function messagingFailure(error: unknown) {
  if (error instanceof MessagingError)
    return apiError(error.code, error.message, error.status);
  if (process.env.NODE_ENV === "development")
    console.error("[messaging]", {
      type: error instanceof Error ? error.name : "UnknownError",
    });
  return apiError(
    "MESSAGING_FAILED",
    "The messaging request could not be processed",
    500,
  );
}
