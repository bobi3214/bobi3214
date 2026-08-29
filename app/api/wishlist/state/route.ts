import { apiError, apiSuccess } from "@/lib/api/response";
import { getStayApiUser } from "@/features/stays/services/api-auth";
import { savedState } from "@/features/wishlist/services/wishlist-service";
export async function GET(request: Request) {
  const user = await getStayApiUser();
  if (!user)
    return apiError("UNAUTHORIZED", "Verified authentication required", 401);
  const q = new URL(request.url).searchParams;
  const listingId = q.get("listingId") ?? undefined;
  const hostId = q.get("hostId") ?? undefined;
  if ((listingId ? 1 : 0) + (hostId ? 1 : 0) !== 1)
    return apiError("VALIDATION_ERROR", "Supply exactly one resource", 422);
  return apiSuccess(await savedState(user.id, { listingId, hostId }));
}
