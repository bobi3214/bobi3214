import { apiError, apiSuccess } from "@/lib/api/response";
import { requestListSchema } from "@/features/stays/schemas/stay-request";
import { getStayApiUser } from "@/features/stays/services/api-auth";
import { listStayRequests } from "@/features/stays/services/stay-request-service";

export async function GET(request: Request) {
  const user = await getStayApiUser();
  if (!user) return apiError("UNAUTHORIZED", "Authentication required", 401);
  if (user.role !== "HOST" && user.role !== "ADMIN")
    return apiError("FORBIDDEN", "Host access required", 403);
  const parsed = requestListSchema.safeParse({
    ...Object.fromEntries(new URL(request.url).searchParams),
    scope: "received",
  });
  if (!parsed.success)
    return apiError(
      "VALIDATION_ERROR",
      "Invalid request filters",
      422,
      parsed.error.flatten(),
    );
  return apiSuccess(await listStayRequests(user.id, user.role, parsed.data));
}
