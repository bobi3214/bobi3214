import type { IncomingHttpHeaders } from "node:http";
import { getToken } from "next-auth/jwt";
import { socketPrisma } from "./database";

function normalizedHeaders(headers: IncomingHttpHeaders) {
  return Object.fromEntries(
    Object.entries(headers).flatMap(([key, value]) =>
      value === undefined
        ? []
        : [[key, Array.isArray(value) ? value.join(",") : value]],
    ),
  );
}
export async function authenticateSocket(headers: IncomingHttpHeaders) {
  const token = await getToken({
    req: { headers: normalizedHeaders(headers) },
    secret: process.env.AUTH_SECRET,
    secureCookie: process.env.NODE_ENV === "production",
  });
  const userId = typeof token?.id === "string" ? token.id : token?.sub;
  if (!userId) return null;
  return socketPrisma.user.findFirst({
    where: {
      id: userId,
      deletedAt: null,
      status: "ACTIVE",
      emailVerified: { not: null },
    },
    select: { id: true, role: true },
  });
}
