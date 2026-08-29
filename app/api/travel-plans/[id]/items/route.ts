import { apiError, apiSuccess } from "@/lib/api/response";
import { getStayApiUser } from "@/features/stays/services/api-auth";
import { planItemSchema } from "@/features/planning/schemas/travel-plan";
import { addPlanItem } from "@/features/planning/services/travel-plan-service";
import { planningError } from "@/features/planning/services/api";
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getStayApiUser();
  if (!user)
    return apiError("UNAUTHORIZED", "Verified authentication required", 401);
  try {
    return apiSuccess(
      await addPlanItem(
        user.id,
        (await params).id,
        planItemSchema.parse(await request.json()),
      ),
      201,
    );
  } catch (e) {
    return planningError(e);
  }
}
