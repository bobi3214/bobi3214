import { apiError, apiSuccess } from "@/lib/api/response";
import { getStayApiUser } from "@/features/stays/services/api-auth";
import {
  wishlistInputSchema,
  wishlistListSchema,
} from "@/features/wishlist/schemas/wishlist";
import {
  addWishlist,
  listWishlist,
} from "@/features/wishlist/services/wishlist-service";
import { planningError } from "@/features/planning/services/api";
export async function GET(request: Request) {
  const user = await getStayApiUser();
  if (!user)
    return apiError("UNAUTHORIZED", "Verified authentication required", 401);
  try {
    return apiSuccess(
      await listWishlist(
        user.id,
        wishlistListSchema.parse(
          Object.fromEntries(new URL(request.url).searchParams),
        ),
      ),
    );
  } catch (e) {
    return planningError(e);
  }
}
export async function POST(request: Request) {
  const user = await getStayApiUser();
  if (!user)
    return apiError("UNAUTHORIZED", "Verified authentication required", 401);
  try {
    return apiSuccess(
      await addWishlist(
        user.id,
        wishlistInputSchema.parse(await request.json()),
      ),
      201,
    );
  } catch (e) {
    return planningError(e);
  }
}
