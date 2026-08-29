import { apiError, apiSuccess } from "@/lib/api/response";
import { getStayApiUser } from "@/features/stays/services/api-auth";
import { reorderSchema } from "@/features/planning/schemas/travel-plan";
import { reorderPlanItems } from "@/features/planning/services/travel-plan-service";
import { planningError } from "@/features/planning/services/api";
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getStayApiUser();
  if (!user)
    return apiError("UNAUTHORIZED", "Verified authentication required", 401);
  try {
    return apiSuccess(
      await reorderPlanItems(
        user.id,
        (await params).id,
        reorderSchema.parse(await request.json()).itemIds,
      ),
    );
  } catch (e) {
    return planningError(e);
  }
}
