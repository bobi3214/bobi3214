import { apiError, apiSuccess } from "@/lib/api/response";
import { tripListSchema } from "@/features/stays/schemas/stay-request";
import { getStayApiUser } from "@/features/stays/services/api-auth";
import { listTrips } from "@/features/stays/services/stay-request-service";

export async function GET(request: Request) {
  const user = await getStayApiUser();
  if (!user) return apiError("UNAUTHORIZED", "Authentication required", 401);
  const parsed = tripListSchema.safeParse(
    Object.fromEntries(new URL(request.url).searchParams),
  );
  if (!parsed.success)
    return apiError(
      "VALIDATION_ERROR",
      "Invalid trip filters",
      422,
      parsed.error.flatten(),
    );
  return apiSuccess(await listTrips(user.id, parsed.data));
}
