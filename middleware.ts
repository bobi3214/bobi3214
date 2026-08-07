import NextAuth from "next-auth";

import authConfig from "@/auth.config";

export default NextAuth(authConfig).auth;

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/messages/:path*",
    "/notifications/:path*",
    "/wishlist/:path*",
    "/trips/:path*",
    "/settings/:path*",
    "/profile/:path*",
    "/host/:path*",
    "/admin/:path*",
    "/become-a-host/apply",
    "/become-a-host/status",
  ],
};
