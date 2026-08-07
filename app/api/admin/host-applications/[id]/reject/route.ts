import { apiError, apiSuccess } from "@/lib/api/response";
import { rejectionSchema } from "@/features/host-applications/schemas/host-application";
import {
  getAdminActor,
  hostApplicationFailure,
} from "@/features/host-applications/services/api";
import { rejectHostApplication } from "@/features/host-applications/services/host-application-service";
export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const admin = await getAdminActor();
  if (!admin)
    return apiError("FORBIDDEN", "Administrator access required", 403);
  const parsed = rejectionSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return apiError(
      "VALIDATION_ERROR",
      "A clear rejection reason is required",
      422,
      parsed.error.flatten(),
    );
  try {
    return apiSuccess(
      await rejectHostApplication(
        (await context.params).id,
        admin.id,
        parsed.data.reason,
      ),
    );
  } catch (error) {
    return hostApplicationFailure(error);
  }
}
