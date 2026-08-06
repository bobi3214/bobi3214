import { issueVerificationToken } from "@/features/auth/services/tokens";
import { apiError, apiSuccess } from "@/lib/api/response";
import { prisma } from "@/lib/database/prisma";
import { checkRateLimit, rateLimitKey } from "@/lib/security/rate-limit";
import { acceptsJson, isSameOrigin } from "@/lib/security/request";
import { forgotPasswordSchema } from "@/lib/validation/auth";

const generic =
  "If an unverified account exists, a new verification link has been sent.";
export async function POST(request: Request) {
  if (!isSameOrigin(request))
    return apiError("INVALID_ORIGIN", "Request origin is not allowed.", 403);
  if (!acceptsJson(request))
    return apiError(
      "UNSUPPORTED_MEDIA_TYPE",
      "Content-Type must be application/json.",
      415,
    );
  const parsed = forgotPasswordSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return apiError("VALIDATION_ERROR", "Enter a valid email address.", 400);
  const limited = checkRateLimit(
    rateLimitKey(request, "resend", parsed.data.email),
    3,
    15 * 60_000,
  );
  if (!limited.allowed)
    return apiError("RATE_LIMITED", "Too many requests. Try again later.", 429);
  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    select: {
      id: true,
      email: true,
      name: true,
      emailVerified: true,
      deletedAt: true,
    },
  });
  if (user && !user.emailVerified && !user.deletedAt)
    await issueVerificationToken(user);
  return apiSuccess({ message: generic });
}
