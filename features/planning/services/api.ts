import { ZodError } from "zod";
import { apiError } from "@/lib/api/response";
import { PlanError } from "./travel-plan-service";
import { WishlistError } from "@/features/wishlist/services/wishlist-service";
export function planningError(e: unknown) {
  if (e instanceof ZodError)
    return apiError(
      "VALIDATION_ERROR",
      "Please correct the submitted fields",
      422,
      e.flatten().fieldErrors,
    );
  if (e instanceof PlanError || e instanceof WishlistError)
    return apiError(e.code, e.message, e.status);
  console.error("[planning] unexpected error", {
    type: e instanceof Error ? e.name : "Unknown",
  });
  return apiError("INTERNAL_ERROR", "Unable to complete this request", 500);
}
