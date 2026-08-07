import { apiError, apiSuccess } from "@/lib/api/response";
import {
  editStayRequestSchema,
  requestActionSchema,
} from "@/features/stays/schemas/stay-request";
import { getStayApiUser } from "@/features/stays/services/api-auth";
import { stayApiFailure } from "@/features/stays/services/api-response";
import {
  actOnStayRequest,
  editStayRequest,
  getStayRequest,
  withdrawStayRequest,
} from "@/features/stays/services/stay-request-service";

export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getStayApiUser();
  if (!user) return apiError("UNAUTHORIZED", "Authentication required", 401);
  const item = await getStayRequest((await params).id, user.id);
  return item
    ? apiSuccess(item)
    : apiError("NOT_FOUND", "Stay request unavailable", 404);
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getStayApiUser();
  if (!user) return apiError("UNAUTHORIZED", "Authentication required", 401);
  const body: unknown = await request.json().catch(() => null);
  const isAction =
    typeof body === "object" && body !== null && "action" in body;
  const parsed = (
    isAction ? requestActionSchema : editStayRequestSchema
  ).safeParse(body);
  if (!parsed.success)
    return apiError(
      "VALIDATION_ERROR",
      "Invalid request update",
      422,
      parsed.error.flatten(),
    );
  try {
    return apiSuccess(
      isAction
        ? await actOnStayRequest(
            (await params).id,
            user.id,
            parsed.data as never,
          )
        : await editStayRequest(
            (await params).id,
            user.id,
            parsed.data as never,
          ),
    );
  } catch (error) {
    return stayApiFailure(error);
  }
}

export async function DELETE(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getStayApiUser();
  if (!user) return apiError("UNAUTHORIZED", "Authentication required", 401);
  try {
    return apiSuccess(await withdrawStayRequest((await params).id, user.id));
  } catch (error) {
    return stayApiFailure(error);
  }
}
