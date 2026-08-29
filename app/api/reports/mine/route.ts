import { apiError, apiSuccess } from "@/lib/api/response";
import { getStayApiUser } from "@/features/stays/services/api-auth";
import { reportListSchema } from "@/features/reports/schemas/report";
import { listMyReports } from "@/features/reports/services/report-service";
import { phase11Error } from "@/features/reviews/services/api";
export async function GET(request: Request) {
  const user = await getStayApiUser();
  if (!user)
    return apiError("UNAUTHORIZED", "Verified authentication required", 401);
  try {
    return apiSuccess(
      await listMyReports(
        user.id,
        reportListSchema.parse(
          Object.fromEntries(new URL(request.url).searchParams),
        ),
      ),
    );
  } catch (e) {
    return phase11Error(e);
  }
}
