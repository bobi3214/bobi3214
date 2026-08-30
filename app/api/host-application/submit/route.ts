import { apiError, apiSuccess } from "@/lib/api/response";
import {
  getApplicationActor,
  hostApplicationFailure,
} from "@/features/host-applications/services/api";
import { submitHostApplication } from "@/features/host-applications/services/host-application-service";
import { guardMutation } from "@/lib/security/mutation-guard";
import { RATE_LIMITS } from "@/lib/security/rate-limit";
export async function POST(request: Request) {
  const actor = await getApplicationActor();
  if (!actor) return apiError("UNAUTHORIZED", "Authentication required", 401);
  const blocked = guardMutation(request, {
    scope: "host-application",
    identity: actor.id,
    policy: RATE_LIMITS.hostApplication,
  });
  if (blocked) return blocked;
  try {
    return apiSuccess(await submitHostApplication(actor.id));
  } catch (error) {
    return hostApplicationFailure(error);
  }
}
