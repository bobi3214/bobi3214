import { NextRequest } from "next/server";
import { requireAdminApi } from "@/features/admin/services/api-auth";
import {
  analytics,
  collection,
  dashboard,
  detail,
  moderate,
} from "@/features/admin/services/admin-service";
import {
  adminQuerySchema,
  listingActionSchema,
  reportActionSchema,
  reviewActionSchema,
  userActionSchema,
  verificationActionSchema,
} from "@/features/admin/schemas/admin";
import { apiError, apiSuccess } from "@/lib/api/response";
import { guardMutation } from "@/lib/security/mutation-guard";
import { RATE_LIMITS } from "@/lib/security/rate-limit";
import { logger, requestId } from "@/lib/security/logger";
const schemas = {
  users: userActionSchema,
  listings: listingActionSchema,
  reviews: reviewActionSchema,
  reports: reportActionSchema,
  verifications: verificationActionSchema,
} as const;
function failure(error: unknown, id: string) {
  const status =
    typeof error === "object" && error && "status" in error
      ? Number(error.status)
      : 500;
  logger.error("admin request failed", { requestId: id, error });
  return apiError(
    status === 403
      ? "FORBIDDEN"
      : status === 404
        ? "NOT_FOUND"
        : "ADMIN_REQUEST_FAILED",
    status < 500 && error instanceof Error
      ? error.message
      : "The admin request could not be completed",
    status,
  );
}
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const id = requestId(req);
  try {
    await requireAdminApi();
    const { path } = await params;
    const kind = path[0];
    if (kind === "dashboard") return apiSuccess(await dashboard());
    if (kind === "analytics")
      return apiSuccess(
        await analytics(Number(req.nextUrl.searchParams.get("days") ?? 30)),
      );
    const q = adminQuerySchema.parse(
      Object.fromEntries(req.nextUrl.searchParams),
    );
    return apiSuccess(
      path[1]
        ? await detail(kind, path[1])
        : await collection(kind, q.q, q.status),
    );
  } catch (error) {
    return failure(error, id);
  }
}
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const id = requestId(req);
  try {
    const actor = await requireAdminApi();
    const blocked = guardMutation(req, {
      scope: "admin",
      identity: actor.id,
      policy: RATE_LIMITS.admin,
      json: true,
    });
    if (blocked) return blocked;
    const { path } = await params;
    const schema = schemas[path[0] as keyof typeof schemas];
    if (!schema || !path[1])
      throw Object.assign(new Error("Unknown moderation endpoint"), {
        status: 404,
      });
    const input = schema.parse(await req.json());
    return apiSuccess(await moderate(path[0], path[1], actor.id, input));
  } catch (error) {
    return failure(error, id);
  }
}
