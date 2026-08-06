import "server-only";
import { prisma } from "@/lib/database/prisma";
import { canDisconnectProvider } from "./connected-account-policy";

export async function getConnectedAccounts(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      passwordHash: true,
      emailVerified: true,
      accounts: {
        select: { id: true, provider: true, providerAccountId: true },
        orderBy: { provider: "asc" },
      },
    },
  });
  if (!user) return null;
  return {
    hasPasswordLogin: Boolean(user.passwordHash && user.emailVerified),
    accounts: user.accounts.map(({ provider }) => ({ provider })),
    canDisconnectGoogle: canDisconnectProvider({
      hasVerifiedPassword: Boolean(user.passwordHash && user.emailVerified),
      providerAccountCount: user.accounts.length,
    }),
  };
}

export async function disconnectGoogleAccount(userId: string) {
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({
      where: { id: userId },
      select: {
        passwordHash: true,
        emailVerified: true,
        accounts: { select: { id: true, provider: true } },
      },
    });
    if (!user) throw new Error("USER_NOT_FOUND");
    const google = user.accounts.find(
      (account) => account.provider === "google",
    );
    if (!google) throw new Error("ACCOUNT_NOT_CONNECTED");
    if (
      !canDisconnectProvider({
        hasVerifiedPassword: Boolean(user.passwordHash && user.emailVerified),
        providerAccountCount: user.accounts.length,
      })
    )
      throw new Error("ONLY_LOGIN_METHOD");
    await tx.account.delete({ where: { id: google.id } });
    return { disconnected: true };
  });
}
