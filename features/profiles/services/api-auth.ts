import "server-only";
import { auth } from "@/auth";
import { UserStatus } from "@/generated/prisma/enums";
import { prisma } from "@/lib/database/prisma";

export async function getApiUser() {
  const session = await auth();
  if (!session?.user?.id) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, role: true, status: true, deletedAt: true },
  });
  return user && !user.deletedAt && user.status === UserStatus.ACTIVE
    ? user
    : null;
}
