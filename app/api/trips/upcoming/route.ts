import { apiError, apiSuccess } from "@/lib/api/response";
import { getStayApiUser } from "@/features/stays/services/api-auth";
import { listTrips } from "@/features/stays/services/stay-request-service";
export async function GET() {
  const user = await getStayApiUser();
  return user
    ? apiSuccess(
        await listTrips(user.id, { page: 1, pageSize: 24, view: "upcoming" }),
      )
    : apiError("UNAUTHORIZED", "Authentication required", 401);
}
