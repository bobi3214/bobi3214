import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import authConfig from "@/auth.config";
const { auth } = NextAuth(authConfig);
const unsafe = new Set(["POST", "PUT", "PATCH", "DELETE"]);
export default auth((request) => {
  if (
    request.nextUrl.pathname.startsWith("/api/") &&
    unsafe.has(request.method)
  ) {
    const expected = new URL(
      process.env.NEXT_PUBLIC_APP_URL ?? request.nextUrl.origin,
    ).origin;
    const origin = request.headers.get("origin");
    const fetchSite = request.headers.get("sec-fetch-site");
    const referer = request.headers.get("referer");
    const crossOrigin = origin
      ? origin !== expected
      : fetchSite
        ? !["same-origin", "same-site", "none"].includes(fetchSite)
        : referer
          ? new URL(referer).origin !== expected
          : false;
    if (crossOrigin)
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "INVALID_ORIGIN",
            message: "Request origin is not allowed",
          },
        },
        { status: 403 },
      );
  }
  return NextResponse.next();
});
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
    "/api/((?!auth/).*)",
  ],
};
