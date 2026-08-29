import { apiError, apiSuccess } from "@/lib/api/response";
import { getStayApiUser } from "@/features/stays/services/api-auth";
import { updateTravelPlanSchema } from "@/features/planning/schemas/travel-plan";
import {
  deletePlan,
  getPlan,
  updatePlan,
} from "@/features/planning/services/travel-plan-service";
import { planningError } from "@/features/planning/services/api";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getStayApiUser();
  if (!user)
    return apiError("UNAUTHORIZED", "Verified authentication required", 401);
  const plan = await getPlan(user.id, (await params).id);
  return plan
    ? apiSuccess(plan)
    : apiError("TRAVEL_PLAN_NOT_FOUND", "Travel plan was not found", 404);
}
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getStayApiUser();
  if (!user)
    return apiError("UNAUTHORIZED", "Verified authentication required", 401);
  try {
    return apiSuccess(
      await updatePlan(
        user.id,
        (await params).id,
        updateTravelPlanSchema.parse(await request.json()),
      ),
    );
  } catch (e) {
    return planningError(e);
  }
}
export async function DELETE(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getStayApiUser();
  if (!user)
    return apiError("UNAUTHORIZED", "Verified authentication required", 401);
  try {
    await deletePlan(user.id, (await params).id);
    return apiSuccess({ deleted: true });
  } catch (e) {
    return planningError(e);
  }
}
