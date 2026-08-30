import { apiError, apiSuccess } from "@/lib/api/response";
import {
  createStayRequestSchema,
  requestListSchema,
} from "@/features/stays/schemas/stay-request";
import { getStayApiUser } from "@/features/stays/services/api-auth";
import { stayApiFailure } from "@/features/stays/services/api-response";
import {
  createStayRequest,
  listStayRequests,
} from "@/features/stays/services/stay-request-service";
import { guardMutation } from "@/lib/security/mutation-guard";
import { RATE_LIMITS } from "@/lib/security/rate-limit";
export async function POST(request: Request) {
  const user = await getStayApiUser();
  if (!user)
    return apiError("UNAUTHORIZED", "A verified account is required", 401);
  const blocked = guardMutation(request, {
    scope: "stay-request",
    identity: user.id,
    policy: RATE_LIMITS.stayRequest,
    json: true,
  });
  if (blocked) return blocked;
  const parsed = createStayRequestSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return apiError(
      "VALIDATION_ERROR",
      "Please correct the request details",
      422,
      parsed.error.flatten(),
    );
  try {
    return apiSuccess(await createStayRequest(user.id, parsed.data), 201);
  } catch (error) {
    return stayApiFailure(error);
  }
}
export async function GET(request: Request) {
  const user = await getStayApiUser();
  if (!user) return apiError("UNAUTHORIZED", "Authentication required", 401);
  const parsed = requestListSchema.safeParse(
    Object.fromEntries(new URL(request.url).searchParams),
  );
  if (!parsed.success)
    return apiError(
      "VALIDATION_ERROR",
      "Invalid request filters",
      422,
      parsed.error.flatten(),
    );
  return apiSuccess(await listStayRequests(user.id, user.role, parsed.data));
}
