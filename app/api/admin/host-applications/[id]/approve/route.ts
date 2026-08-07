import { apiError, apiSuccess } from "@/lib/api/response";
import {
  getAdminActor,
  hostApplicationFailure,
} from "@/features/host-applications/services/api";
import { approveHostApplication } from "@/features/host-applications/services/host-application-service";
export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const admin = await getAdminActor();
  if (!admin)
    return apiError("FORBIDDEN", "Administrator access required", 403);
  try {
    return apiSuccess(
      await approveHostApplication((await context.params).id, admin.id),
    );
  } catch (error) {
    return hostApplicationFailure(error);
  }
}
