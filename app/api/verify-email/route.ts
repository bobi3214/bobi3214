import { UserStatus } from "@/generated/prisma/enums";
import { tokenState } from "@/features/auth/services/guards";
import { apiError, apiSuccess } from "@/lib/api/response";
import { prisma } from "@/lib/database/prisma";
import { hashToken } from "@/lib/security/token";
import { acceptsJson, isSameOrigin } from "@/lib/security/request";
import { tokenSchema } from "@/lib/validation/auth";

export async function POST(request: Request) {
  if (!isSameOrigin(request))
    return apiError("INVALID_ORIGIN", "Request origin is not allowed.", 403);
  if (!acceptsJson(request))
    return apiError(
      "UNSUPPORTED_MEDIA_TYPE",
      "Content-Type must be application/json.",
      415,
    );
  const parsed = tokenSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return apiError("INVALID_TOKEN", "The verification link is invalid.", 400);
  const token = await prisma.emailVerificationToken.findUnique({
    where: { tokenHash: hashToken(parsed.data.token) },
  });
  if (!token)
    return apiError("INVALID_TOKEN", "The verification link is invalid.", 400);
  const state = tokenState(token);
  if (state === "used")
    return apiError(
      "TOKEN_USED",
      "This verification link has already been used.",
      400,
    );
  if (state === "expired")
    return apiError(
      "TOKEN_EXPIRED",
      "This verification link has expired.",
      400,
    );
  await prisma.$transaction([
    prisma.user.update({
      where: { id: token.userId },
      data: { emailVerified: new Date(), status: UserStatus.ACTIVE },
    }),
    prisma.emailVerificationToken.update({
      where: { id: token.id },
      data: { usedAt: new Date() },
    }),
  ]);
  return apiSuccess({ message: "Email verified. You can now log in." });
}
