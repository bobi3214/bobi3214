import "server-only";
import { prisma } from "@/lib/database/prisma";
import { serverEnv } from "@/lib/env/server";

type OAuthAttempt = {
  provider: string;
  providerAccountId?: string | null;
  email?: string | null;
};

export async function logOAuthAttempt({
  provider,
  providerAccountId,
  email,
}: OAuthAttempt) {
  if (serverEnv.NODE_ENV !== "development") return;
  const matchingUser = email
    ? await prisma.user.findUnique({
        where: { email: email.toLowerCase() },
        select: {
          status: true,
          deletedAt: true,
          accounts: {
            where: { provider },
            select: { providerAccountId: true },
          },
        },
      })
    : null;
  const accountExists = providerAccountId
    ? Boolean(
        await prisma.account.findUnique({
          where: {
            provider_providerAccountId: { provider, providerAccountId },
          },
          select: { id: true },
        }),
      )
    : Boolean(matchingUser?.accounts.length);
  console.info("[auth][oauth]", {
    type: "OAuthSignInAttempt",
    provider,
    emailReturned: Boolean(email),
    matchingUserExists: Boolean(matchingUser),
    accountStatus: matchingUser?.deletedAt
      ? "SOFT_DELETED"
      : (matchingUser?.status ?? null),
    oauthAccountExists: accountExists,
  });
}
