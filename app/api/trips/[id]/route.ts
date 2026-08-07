import { apiError, apiSuccess } from "@/lib/api/response";
import { getStayApiUser } from "@/features/stays/services/api-auth";
import { getTrip } from "@/features/stays/services/stay-request-service";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getStayApiUser();
  if (!user) return apiError("UNAUTHORIZED", "Authentication required", 401);
  const trip = await getTrip((await params).id, user.id);
  return trip
    ? apiSuccess(trip)
    : apiError("NOT_FOUND", "Trip unavailable", 404);
}
