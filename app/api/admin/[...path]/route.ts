import { NextRequest, NextResponse } from "next/server";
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
const schemas = {
  users: userActionSchema,
  listings: listingActionSchema,
  reviews: reviewActionSchema,
  reports: reportActionSchema,
  verifications: verificationActionSchema,
} as const;
function failure(e: unknown) {
  const status =
    typeof e === "object" && e && "status" in e ? Number(e.status) : 400;
  return NextResponse.json(
    {
      error: {
        code: status === 403 ? "FORBIDDEN" : "ADMIN_REQUEST_FAILED",
        message: e instanceof Error ? e.message : "Request failed",
      },
    },
    { status },
  );
}
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  try {
    await requireAdminApi();
    const { path } = await params;
    const kind = path[0];
    if (kind === "dashboard")
      return NextResponse.json({ data: await dashboard() });
    if (kind === "analytics")
      return NextResponse.json({
        data: await analytics(
          Number(req.nextUrl.searchParams.get("days") ?? 30),
        ),
      });
    const q = adminQuerySchema.parse(
      Object.fromEntries(req.nextUrl.searchParams),
    );
    return NextResponse.json({
      data: path[1]
        ? await detail(kind, path[1])
        : await collection(kind, q.q, q.status),
    });
  } catch (e) {
    return failure(e);
  }
}
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  try {
    const actor = await requireAdminApi();
    const { path } = await params;
    const schema = schemas[path[0] as keyof typeof schemas];
    if (!schema || !path[1])
      throw Object.assign(new Error("Unknown moderation endpoint"), {
        status: 404,
      });
    const input = schema.parse(await req.json());
    return NextResponse.json({
      data: await moderate(path[0], path[1], actor.id, input),
    });
  } catch (e) {
    return failure(e);
  }
}
