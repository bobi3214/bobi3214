import "server-only";

import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { UserRole, UserStatus } from "@/generated/prisma/enums";
import { prisma } from "@/lib/database/prisma";
import { safeRedirectPath } from "@/lib/security/safe-redirect";

export async function getCurrentSession() {
  return auth();
}

export async function getCurrentUser() {
  const session = await auth();
  if (!session?.user?.id) return null;
  return prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      username: true,
      role: true,
      status: true,
      emailVerified: true,
      deletedAt: true,
      sessionVersion: true,
    },
  });
}

export async function requireAuthenticatedUser(callbackUrl = "/dashboard") {
  const user = await getCurrentUser();
  if (!user)
    redirect(
      `/login?callbackUrl=${encodeURIComponent(safeRedirectPath(callbackUrl))}`,
    );
  if (
    user.deletedAt ||
    user.status === UserStatus.SUSPENDED ||
    user.status === UserStatus.DEACTIVATED
  )
    redirect("/auth-error?error=AccessDenied");
  return user;
}

export async function requireVerifiedUser(callbackUrl = "/dashboard") {
  const user = await requireAuthenticatedUser(callbackUrl);
  if (!user.emailVerified || user.status === UserStatus.PENDING_VERIFICATION)
    redirect("/verify-email");
  return user;
}

export async function requireRole(...roles: UserRole[]) {
  const user = await requireVerifiedUser();
  if (!roles.includes(user.role)) redirect("/dashboard");
  return user;
}

export const requireAdmin = () => requireRole(UserRole.ADMIN);
