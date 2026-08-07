import "server-only";
import { getCurrentUser } from "@/lib/auth/current-user";

export async function getStayApiUser() {
  const user = await getCurrentUser();
  if (
    !user ||
    user.status !== "ACTIVE" ||
    user.deletedAt ||
    !user.emailVerified
  )
    return null;
  return user;
}
