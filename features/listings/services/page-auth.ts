import "server-only";
import { redirect } from "next/navigation";
import { UserRole } from "@/generated/prisma/enums";
import { requireVerifiedUser } from "@/lib/auth/current-user";
export async function requireHost(path: string) {
  const user = await requireVerifiedUser(path);
  if (user.role !== UserRole.HOST && user.role !== UserRole.ADMIN)
    redirect("/dashboard");
  return user;
}
