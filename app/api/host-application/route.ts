import { apiError, apiSuccess } from "@/lib/api/response";
import { hostApplicationDraftSchema } from "@/features/host-applications/schemas/host-application";
import {
  getApplicationActor,
  hostApplicationFailure,
} from "@/features/host-applications/services/api";
import {
  getHostApplication,
  saveHostApplication,
} from "@/features/host-applications/services/host-application-service";

export async function GET() {
  const actor = await getApplicationActor();
  if (!actor) return apiError("UNAUTHORIZED", "Authentication required", 401);
  return apiSuccess(await getHostApplication(actor.id));
}

async function save(request: Request) {
  const actor = await getApplicationActor();
  if (!actor) return apiError("UNAUTHORIZED", "Authentication required", 401);
  const parsed = hostApplicationDraftSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return apiError(
      "VALIDATION_ERROR",
      "Please correct the application fields",
      422,
      parsed.error.flatten(),
    );
  try {
    return apiSuccess(await saveHostApplication(actor.id, parsed.data), 201);
  } catch (error) {
    return hostApplicationFailure(error);
  }
}

export const POST = save;
export const PATCH = save;
