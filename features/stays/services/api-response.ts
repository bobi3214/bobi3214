import { apiError } from "@/lib/api/response";
import { StayRequestError } from "./stay-request-service";

export function stayApiFailure(error: unknown) {
  if (error instanceof StayRequestError)
    return apiError(error.code, error.message, error.status);
  if (process.env.NODE_ENV === "development")
    console.error("[stay-request]", {
      type: error instanceof Error ? error.name : "UnknownError",
    });
  return apiError(
    "REQUEST_FAILED",
    "The stay request could not be processed",
    500,
  );
}
