import {
  tokenState,
  isEligibleForAuthentication,
} from "@/features/auth/services/guards";
import { apiError, apiSuccess } from "@/lib/api/response";
import { prisma } from "@/lib/database/prisma";
import { hashPassword } from "@/lib/security/password";
import { checkRateLimit, rateLimitKey } from "@/lib/security/rate-limit";
import { acceptsJson, isSameOrigin } from "@/lib/security/request";
import { hashToken } from "@/lib/security/token";
import { resetPasswordSchema } from "@/lib/validation/auth";

export async function POST(request: Request) {
  if (!isSameOrigin(request))
    return apiError("INVALID_ORIGIN", "Request origin is not allowed.", 403);
  if (!acceptsJson(request))
    return apiError(
      "UNSUPPORTED_MEDIA_TYPE",
      "Content-Type must be application/json.",
      415,
    );
  const limited = checkRateLimit(
    rateLimitKey(request, "reset"),
    5,
    15 * 60_000,
  );
  if (!limited.allowed)
    return apiError(
      "RATE_LIMITED",
      "Too many reset attempts. Try again later.",
      429,
    );
  const parsed = resetPasswordSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return apiError(
      "VALIDATION_ERROR",
      "The reset request is invalid.",
      400,
      parsed.error.flatten().fieldErrors,
    );
  const token = await prisma.passwordResetToken.findUnique({
    where: { tokenHash: hashToken(parsed.data.token) },
    include: { user: true },
  });
  if (!token)
    return apiError("INVALID_TOKEN", "The reset link is invalid.", 400);
  const state = tokenState(token);
  if (state === "used")
    return apiError(
      "TOKEN_USED",
      "This reset link has already been used.",
      400,
    );
  if (state === "expired")
    return apiError("TOKEN_EXPIRED", "This reset link has expired.", 400);
  if (!isEligibleForAuthentication(token.user))
    return apiError(
      "ACCOUNT_RESTRICTED",
      "This account cannot reset its password.",
      403,
    );
  const now = new Date();
  await prisma.$transaction([
    prisma.user.update({
      where: { id: token.userId },
      data: {
        passwordHash: await hashPassword(parsed.data.password),
        sessionVersion: { increment: 1 },
      },
    }),
    prisma.passwordResetToken.updateMany({
      where: { userId: token.userId, usedAt: null },
      data: { usedAt: now },
    }),
  ]);
  return apiSuccess({
    message: "Password reset successfully. Please log in again.",
  });
}
