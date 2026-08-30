import { apiError, apiSuccess } from "@/lib/api/response";
import { getStayApiUser } from "@/features/stays/services/api-auth";
import { reportSchema } from "@/features/reports/schemas/report";
import { createReport } from "@/features/reports/services/report-service";
import { phase11Error } from "@/features/reviews/services/api";
import { guardMutation } from "@/lib/security/mutation-guard";
import { RATE_LIMITS } from "@/lib/security/rate-limit";
export async function POST(request: Request) {
  const user = await getStayApiUser();
  if (!user)
    return apiError("UNAUTHORIZED", "Verified authentication required", 401);
  const blocked = guardMutation(request, {
    scope: "report",
    identity: user.id,
    policy: RATE_LIMITS.report,
    json: true,
  });
  if (blocked) return blocked;
  try {
    return apiSuccess(
      await createReport(user.id, reportSchema.parse(await request.json())),
      201,
    );
  } catch (error) {
    return phase11Error(error);
  }
}
