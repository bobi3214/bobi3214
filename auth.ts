import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";

import authConfig from "@/auth.config";
import { UserRole, UserStatus } from "@/generated/prisma/enums";
import { prisma } from "@/lib/database/prisma";
import { serverEnv } from "@/lib/env/server";
import { verifyPassword } from "@/lib/security/password";
import { checkRateLimit, rateLimitKey } from "@/lib/security/rate-limit";
import { loginSchema } from "@/lib/validation/auth";
import { logOAuthAttempt } from "@/features/auth/services/oauth-diagnostics";
import { canGoogleSignIn } from "@/features/auth/services/oauth-policy";
import { evaluateGoogleLink } from "@/features/auth/services/connected-account-policy";
import {
  canCreateCredentialsSession,
  credentialsAccountReason,
} from "@/features/auth/services/credentials-policy";

class InvalidCredentials extends CredentialsSignin {
  code = "credentials";
}

const isUserRole = (value: unknown): value is UserRole =>
  typeof value === "string" &&
  Object.values(UserRole).some((role) => role === value);
const isUserStatus = (value: unknown): value is UserStatus =>
  typeof value === "string" &&
  Object.values(UserStatus).some((status) => status === value);

const providers = [
  Credentials({
    credentials: { email: {}, password: {} },
    async authorize(credentials, request) {
      const parsed = loginSchema.safeParse(credentials);
      if (!parsed.success) {
        if (serverEnv.NODE_ENV === "development")
          console.info("[auth][credentials]", {
            type: "AuthorizeRejected",
            reason: "INVALID_INPUT",
          });
        throw new InvalidCredentials();
      }
      if (
        !checkRateLimit(
          rateLimitKey(request, "login", parsed.data.email),
          10,
          15 * 60_000,
        ).allowed
      ) {
        if (serverEnv.NODE_ENV === "development")
          console.info("[auth][credentials]", {
            type: "AuthorizeRejected",
            reason: "RATE_LIMITED",
          });
        throw new InvalidCredentials();
      }
      const user = await prisma.user.findUnique({
        where: { email: parsed.data.email },
      });
      if (!user?.passwordHash || !canCreateCredentialsSession(user)) {
        if (serverEnv.NODE_ENV === "development")
          console.info("[auth][credentials]", {
            type: "AuthorizeRejected",
            reason: credentialsAccountReason(user, Boolean(user?.passwordHash)),
            matchingUserExists: Boolean(user),
            accountStatus: user?.status ?? null,
          });
        throw new InvalidCredentials();
      }
      if (!(await verifyPassword(parsed.data.password, user.passwordHash))) {
        if (serverEnv.NODE_ENV === "development")
          console.info("[auth][credentials]", {
            type: "AuthorizeRejected",
            reason: "PASSWORD_MISMATCH",
            matchingUserExists: true,
            accountStatus: user.status,
          });
        throw new InvalidCredentials();
      }
      if (serverEnv.NODE_ENV === "development")
        console.info("[auth][credentials]", {
          type: "AuthorizeSucceeded",
          userIdPresent: true,
          role: user.role,
          status: user.status,
          emailVerified: Boolean(user.emailVerified),
        });
      return {
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
        username: user.username,
        role: user.role,
        status: user.status,
        sessionVersion: user.sessionVersion,
      };
    },
  }),
  ...(serverEnv.AUTH_GOOGLE_ID && serverEnv.AUTH_GOOGLE_SECRET
    ? [
        Google({
          clientId: serverEnv.AUTH_GOOGLE_ID,
          clientSecret: serverEnv.AUTH_GOOGLE_SECRET,
        }),
      ]
    : []),
];

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  secret: serverEnv.AUTH_SECRET,
  trustHost: serverEnv.AUTH_TRUST_HOST,
  adapter: PrismaAdapter(prisma),
  providers,
  logger: {
    error(error) {
      const type = "type" in error ? String(error.type) : "UnknownAuthError";
      if (type === "CredentialsSignin") {
        console.warn("[auth] Credentials sign-in rejected.");
        return;
      }
      console.error("[auth][error]", {
        type,
        provider: type.startsWith("OAuth") ? "google" : null,
      });
      if (type === "OAuthAccountNotLinked")
        console.warn(
          "[auth][oauth] Existing email has no linked Google account; automatic email linking remains disabled.",
        );
    },
  },
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account, profile }) {
      if (account?.provider === "google")
        await logOAuthAttempt({
          provider: account.provider,
          providerAccountId: account.providerAccountId,
          email: user.email,
        });
      const stored = user.id
        ? await prisma.user.findUnique({ where: { id: user.id } })
        : null;
      if (account?.provider === "credentials")
        return Boolean(stored && canCreateCredentialsSession(stored));
      if (account?.provider === "google") {
        const providerEmailVerified = Boolean(
          profile &&
          "email_verified" in profile &&
          profile.email_verified === true,
        );
        const currentSession = await auth();
        if (currentSession?.user?.id) {
          const [sessionUser, providerAccount] = await Promise.all([
            prisma.user.findUnique({
              where: { id: currentSession.user.id },
              select: {
                id: true,
                email: true,
                emailVerified: true,
                status: true,
                deletedAt: true,
              },
            }),
            prisma.account.findUnique({
              where: {
                provider_providerAccountId: {
                  provider: account.provider,
                  providerAccountId: account.providerAccountId,
                },
              },
              select: { userId: true },
            }),
          ]);
          const decision = evaluateGoogleLink({
            sessionUserId: currentSession.user.id,
            sessionEmail: currentSession.user.email,
            googleEmail: user.email,
            googleEmailVerified: providerEmailVerified,
            user: sessionUser,
            providerAccountOwnerId: providerAccount?.userId,
          });
          if (!decision.allowed && serverEnv.NODE_ENV === "development")
            console.warn("[auth][oauth]", {
              type: "OAuthAccountLinkRejected",
              provider: account.provider,
              reason: decision.reason,
            });
          return decision.allowed;
        }
        return canGoogleSignIn({
          email: user.email,
          providerEmailVerified,
          storedUser: stored,
        });
      }
      if (!user.email) return false;
      if (
        stored &&
        (stored.deletedAt ||
          stored.status === UserStatus.SUSPENDED ||
          stored.status === UserStatus.DEACTIVATED)
      )
        return false;
      return true;
    },
    async jwt({ token, user }) {
      if (serverEnv.NODE_ENV === "development")
        console.info("[auth][jwt]", {
          userPresent: Boolean(user),
          tokenUserIdPresent:
            typeof token.id === "string" || typeof token.sub === "string",
        });
      if (user) {
        if (user.id) token.id = user.id;
        token.role = user.role ?? UserRole.TRAVELER;
        token.status = user.status ?? UserStatus.PENDING_VERIFICATION;
        token.sessionVersion = user.sessionVersion ?? 0;
        token.username = user.username ?? null;
      } else if (typeof token.id === "string") {
        const current = await prisma.user.findUnique({
          where: { id: token.id },
          select: {
            role: true,
            status: true,
            deletedAt: true,
            sessionVersion: true,
            username: true,
          },
        });
        if (
          !current ||
          current.deletedAt ||
          current.sessionVersion !== token.sessionVersion
        ) {
          token.status = UserStatus.DEACTIVATED;
        } else {
          token.role = current.role;
          token.status = current.status;
          token.username = current.username;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (typeof token.id === "string") session.user.id = token.id;
      if (isUserRole(token.role)) session.user.role = token.role;
      if (isUserStatus(token.status)) session.user.status = token.status;
      session.user.username =
        typeof token.username === "string" ? token.username : null;
      if (serverEnv.NODE_ENV === "development")
        console.info("[auth][session]", {
          userIdPresent: Boolean(session.user.id),
          emailPresent: Boolean(session.user.email),
          role: session.user.role,
          status: session.user.status,
        });
      return session;
    },
  },
  events: {
    async createUser({ user }) {
      await prisma.user.update({
        where: { id: user.id },
        data: {
          role: UserRole.TRAVELER,
          status: UserStatus.ACTIVE,
          emailVerified: new Date(),
          passwordHash: null,
          profile: { create: { privacy: { create: {} } } },
        },
      });
      if (serverEnv.NODE_ENV === "development")
        console.info("[auth][oauth]", {
          type: "OAuthUserCreated",
          provider: "google",
          emailReturned: Boolean(user.email),
          role: UserRole.TRAVELER,
          status: UserStatus.ACTIVE,
          emailVerified: true,
          passwordHashPresent: false,
          profileCreated: true,
        });
    },
    async linkAccount({ account }) {
      if (serverEnv.NODE_ENV === "development")
        console.info("[auth][oauth]", {
          type: "OAuthAccountLinked",
          provider: account.provider,
          emailReturned: null,
          matchingUserExists: true,
          oauthAccountExists: true,
        });
    },
  },
});
