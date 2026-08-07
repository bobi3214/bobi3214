import { apiError } from "@/lib/api/response";
import { getCurrentUser } from "@/lib/auth/current-user";
import { HostApplicationError } from "./host-application-service";

export async function getApplicationActor() {
  return getCurrentUser();
}

export async function getAdminActor() {
  const user = await getCurrentUser();
  return user?.role === "ADMIN" && user.status === "ACTIVE" && !user.deletedAt
    ? user
    : null;
}

export function hostApplicationFailure(error: unknown) {
  if (error instanceof HostApplicationError)
    return apiError(error.code, error.message, error.status);
  if (process.env.NODE_ENV === "development")
    console.error("[host-application]", {
      type: error instanceof Error ? error.name : "UnknownError",
    });
  return apiError(
    "HOST_APPLICATION_FAILED",
    "The host application could not be processed",
    500,
  );
}
