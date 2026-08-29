import { apiError, apiSuccess } from "@/lib/api/response";
import { getStayApiUser } from "@/features/stays/services/api-auth";
import { reportSchema } from "@/features/reports/schemas/report";
import { createReport } from "@/features/reports/services/report-service";
import { phase11Error } from "@/features/reviews/services/api";
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getStayApiUser();
  if (!user)
    return apiError("UNAUTHORIZED", "Verified authentication required", 401);
  try {
    const body = reportSchema
      .omit({ type: true, targetId: true })
      .parse(await request.json());
    return apiSuccess(
      await createReport(user.id, {
        ...body,
        type: "REVIEW",
        targetId: (await params).id,
      }),
      201,
    );
  } catch (e) {
    return phase11Error(e);
  }
}
