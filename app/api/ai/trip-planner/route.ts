import { ZodError } from "zod";
import { apiError, apiSuccess } from "@/lib/api/response";
import { getStayApiUser } from "@/features/stays/services/api-auth";
import { tripPlannerSchema } from "@/features/ai-trip-planner/schemas/trip-planner";
import {
  generateTripPlan,
  PlannerError,
} from "@/features/ai-trip-planner/services/trip-planner-service";
import {
  checkRateLimit,
  rateLimitKey,
  RATE_LIMITS,
} from "@/lib/security/rate-limit";
export async function POST(request: Request) {
  const user = await getStayApiUser();
  if (!user)
    return apiError("UNAUTHORIZED", "Verified authentication required", 401);
  const rate = checkRateLimit(
    rateLimitKey(request, "ai-trip-planner", user.id),
    RATE_LIMITS.ai.limit,
    RATE_LIMITS.ai.windowMs,
  );
  if (!rate.allowed)
    return apiError(
      "RATE_LIMITED",
      "Please wait before creating another plan",
      429,
    );
  try {
    return apiSuccess(
      await generateTripPlan(
        user.id,
        tripPlannerSchema.parse(await request.json()),
      ),
    );
  } catch (e) {
    if (e instanceof ZodError)
      return apiError(
        "VALIDATION_ERROR",
        "Invalid trip plan request",
        400,
        e.flatten(),
      );
    if (e instanceof PlannerError) return apiError(e.code, e.message, e.status);
    console.error("[trip-planner] generation failed");
    return apiError(
      "PLANNER_UNAVAILABLE",
      "The trip planner is temporarily unavailable",
      503,
    );
  }
}
