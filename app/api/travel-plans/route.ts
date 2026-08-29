import { apiError, apiSuccess } from "@/lib/api/response";
import { getStayApiUser } from "@/features/stays/services/api-auth";
import {
  createTravelPlanSchema,
  planListSchema,
} from "@/features/planning/schemas/travel-plan";
import {
  createPlan,
  listPlans,
} from "@/features/planning/services/travel-plan-service";
import { planningError } from "@/features/planning/services/api";
export async function GET(request: Request) {
  const user = await getStayApiUser();
  if (!user)
    return apiError("UNAUTHORIZED", "Verified authentication required", 401);
  try {
    return apiSuccess(
      await listPlans(
        user.id,
        planListSchema.parse(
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
      await createPlan(
        user.id,
        createTravelPlanSchema.parse(await request.json()),
      ),
      201,
    );
  } catch (e) {
    return planningError(e);
  }
}
