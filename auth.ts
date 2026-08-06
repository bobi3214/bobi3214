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
      if (!parsed.success) throw new InvalidCredentials();
      if (
        !checkRateLimit(
          rateLimitKey(request, "login", parsed.data.email),
          10,
          15 * 60_000,
        ).allowed
      )
        throw new InvalidCredentials();
      const user = await prisma.user.findUnique({
        where: { email: parsed.data.email },
      });
      if (
        !user?.passwordHash ||
        user.deletedAt ||
        user.status !== UserStatus.ACTIVE ||
        !user.emailVerified
      )
        throw new InvalidCredentials();
      if (!(await verifyPassword(parsed.data.password, user.passwordHash)))
        throw new InvalidCredentials();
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
  adapter: PrismaAdapter(prisma),
  providers,
  logger: {
    error(error) {
      if ("type" in error && error.type === "CredentialsSignin") {
        console.warn("[auth] Credentials sign-in rejected.");
        return;
      }
      console.error(error);
    },
  },
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account, profile }) {
      if (!user.email) return false;
      const stored = user.id
        ? await prisma.user.findUnique({ where: { id: user.id } })
        : null;
      if (
        stored &&
        (stored.deletedAt ||
          stored.status === UserStatus.SUSPENDED ||
          stored.status === UserStatus.DEACTIVATED)
      )
        return false;
      if (account?.provider === "credentials")
        return (
          stored?.status === UserStatus.ACTIVE && Boolean(stored.emailVerified)
        );
      if (account?.provider === "google")
        return Boolean(
          profile &&
          "email_verified" in profile &&
          profile.email_verified === true,
        );
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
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
          profile: { create: { privacy: { create: {} } } },
        },
      });
    },
  },
});
