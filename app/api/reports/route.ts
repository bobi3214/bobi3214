import { apiError, apiSuccess } from "@/lib/api/response";
import { getStayApiUser } from "@/features/stays/services/api-auth";
import { reportSchema } from "@/features/reports/schemas/report";
import { createReport } from "@/features/reports/services/report-service";
import { phase11Error } from "@/features/reviews/services/api";
export async function POST(request: Request) {
  const user = await getStayApiUser();
  if (!user)
    return apiError("UNAUTHORIZED", "Verified authentication required", 401);
  try {
    return apiSuccess(
      await createReport(user.id, reportSchema.parse(await request.json())),
      201,
    );
  } catch (e) {
    return phase11Error(e);
  }
}
