import type { NextAuthConfig } from "next-auth";

import { safeRedirectPath } from "@/lib/security/safe-redirect";

export default {
  pages: { signIn: "/login", error: "/auth-error" },
  session: { strategy: "jwt", maxAge: 12 * 60 * 60, updateAge: 60 * 60 },
  trustHost: process.env.AUTH_TRUST_HOST === "true",
  callbacks: {
    authorized({ auth }) {
      return Boolean(auth?.user);
    },
    redirect({ url, baseUrl }) {
      if (url.startsWith(baseUrl)) return url;
      return `${baseUrl}${safeRedirectPath(url, "/dashboard")}`;
    },
  },
  providers: [],
} satisfies NextAuthConfig;
