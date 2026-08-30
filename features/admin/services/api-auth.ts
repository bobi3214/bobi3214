import "server-only";
import { getCurrentUser } from "@/lib/auth/current-user";
export async function requireAdminApi() {
  const u = await getCurrentUser();
  if (
    !u ||
    u.role !== "ADMIN" ||
    u.status !== "ACTIVE" ||
    u.deletedAt ||
    !u.emailVerified
  )
    throw Object.assign(new Error("Administrator access required"), {
      status: 403,
    });
  return u;
}
