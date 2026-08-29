import { ZodError } from "zod";
import { apiError } from "@/lib/api/response";
import { ReviewError } from "./review-service";
import { ReportError } from "@/features/reports/services/report-service";
export function phase11Error(error: unknown) {
  if (error instanceof ZodError)
    return apiError(
      "VALIDATION_ERROR",
      "Please correct the highlighted fields",
      422,
      error.flatten().fieldErrors,
    );
  if (error instanceof ReviewError || error instanceof ReportError)
    return apiError(error.code, error.message, error.status);
  console.error("[phase11] unexpected error", {
    type: error instanceof Error ? error.name : "Unknown",
  });
  return apiError("INTERNAL_ERROR", "Unable to complete this request", 500);
}
