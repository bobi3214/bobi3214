import { apiError, apiSuccess } from "@/lib/api/response";
import { getStayApiUser } from "@/features/stays/services/api-auth";
import { updatePlanItemSchema } from "@/features/planning/schemas/travel-plan";
import {
  removePlanItem,
  updatePlanItem,
} from "@/features/planning/services/travel-plan-service";
import { planningError } from "@/features/planning/services/api";
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string; itemId: string }> },
) {
  const user = await getStayApiUser();
  if (!user)
    return apiError("UNAUTHORIZED", "Verified authentication required", 401);
  try {
    const p = await params;
    return apiSuccess(
      await updatePlanItem(
        user.id,
        p.id,
        p.itemId,
        updatePlanItemSchema.parse(await request.json()),
      ),
    );
  } catch (e) {
    return planningError(e);
  }
}
export async function DELETE(
  _: Request,
  { params }: { params: Promise<{ id: string; itemId: string }> },
) {
  const user = await getStayApiUser();
  if (!user)
    return apiError("UNAUTHORIZED", "Verified authentication required", 401);
  try {
    const p = await params;
    await removePlanItem(user.id, p.id, p.itemId);
    return apiSuccess({ deleted: true });
  } catch (e) {
    return planningError(e);
  }
}
