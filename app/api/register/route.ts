import { UserRole, UserStatus } from "@/generated/prisma/enums";
import { apiError, apiSuccess } from "@/lib/api/response";
import { hasErrorCode } from "@/lib/api/errors";
import { prisma } from "@/lib/database/prisma";
import { hashPassword } from "@/lib/security/password";
import { checkRateLimit, rateLimitKey } from "@/lib/security/rate-limit";
import { acceptsJson, isSameOrigin } from "@/lib/security/request";
import { registrationSchema } from "@/lib/validation/auth";
import { issueVerificationToken } from "@/features/auth/services/tokens";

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
    rateLimitKey(request, "register"),
    5,
    15 * 60_000,
  );
  if (!limited.allowed)
    return apiError(
      "RATE_LIMITED",
      "Too many registration attempts. Try again later.",
      429,
    );
  const parsed = registrationSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return apiError(
      "VALIDATION_ERROR",
      "Please correct the highlighted fields.",
      400,
      parsed.error.flatten().fieldErrors,
    );
  const { name, username, email, password } = parsed.data;
  try {
    const user = await prisma.user.create({
      data: {
        name,
        username,
        email,
        passwordHash: await hashPassword(password),
        role: UserRole.TRAVELER,
        status: UserStatus.PENDING_VERIFICATION,
        profile: { create: { privacy: { create: {} } } },
      },
      select: { id: true, name: true, email: true },
    });
    await issueVerificationToken(user);
    return apiSuccess(
      {
        message:
          "Registration successful. Check your email to verify your account.",
      },
      201,
    );
  } catch (error) {
    if (hasErrorCode(error, "P2002"))
      return apiError(
        "REGISTRATION_CONFLICT",
        "An account with that email or username already exists.",
        409,
      );
    console.error(
      "Registration failed",
      error instanceof Error ? error.message : "Unknown error",
    );
    return apiError(
      "INTERNAL_ERROR",
      "Registration could not be completed.",
      500,
    );
  }
}
