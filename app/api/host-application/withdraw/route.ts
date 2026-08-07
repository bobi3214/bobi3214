import { apiError, apiSuccess } from "@/lib/api/response";
import {
  getApplicationActor,
  hostApplicationFailure,
} from "@/features/host-applications/services/api";
import { withdrawHostApplication } from "@/features/host-applications/services/host-application-service";
export async function POST() {
  const actor = await getApplicationActor();
  if (!actor) return apiError("UNAUTHORIZED", "Authentication required", 401);
  try {
    return apiSuccess(await withdrawHostApplication(actor.id));
  } catch (error) {
    return hostApplicationFailure(error);
  }
}
