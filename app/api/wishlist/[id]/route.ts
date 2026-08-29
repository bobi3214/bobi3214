import { apiError, apiSuccess } from "@/lib/api/response";
import { getStayApiUser } from "@/features/stays/services/api-auth";
import { removeWishlist } from "@/features/wishlist/services/wishlist-service";
import { planningError } from "@/features/planning/services/api";
export async function DELETE(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getStayApiUser();
  if (!user)
    return apiError("UNAUTHORIZED", "Verified authentication required", 401);
  try {
    await removeWishlist(user.id, (await params).id);
    return apiSuccess({ deleted: true });
  } catch (e) {
    return planningError(e);
  }
}
