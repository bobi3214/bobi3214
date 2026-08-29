import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { TravelPlanItemType } from "@/generated/prisma/enums";
import { prisma } from "@/lib/database/prisma";
import type {
  CreateTravelPlan,
  PlanItemInput,
  UpdateTravelPlan,
} from "../schemas/travel-plan";
export class PlanError extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number,
  ) {
    super(message);
  }
}
const planSelect = {
  id: true,
  title: true,
  description: true,
  privateNotes: true,
  startDate: true,
  endDate: true,
  status: true,
  coverImage: true,
  createdAt: true,
  updatedAt: true,
  items: {
    orderBy: { position: "asc" as const },
    select: {
      id: true,
      type: true,
      destination: true,
      province: true,
      district: true,
      municipality: true,
      position: true,
      notes: true,
      plannedDate: true,
      listing: {
        select: {
          id: true,
          slug: true,
          title: true,
          city: true,
          district: true,
          province: true,
          approximateLatitude: true,
          approximateLongitude: true,
          photos: { where: { isCover: true }, take: 1, select: { url: true } },
        },
      },
      host: {
        select: {
          id: true,
          name: true,
          username: true,
          image: true,
          profile: {
            select: {
              profilePhoto: true,
              city: true,
              district: true,
              province: true,
            },
          },
        },
      },
    },
  },
} satisfies Prisma.TravelPlanSelect;
const dates = (v: string | null | undefined) =>
  v ? new Date(`${v}T00:00:00.000Z`) : null;
export async function listPlans(
  userId: string,
  input: { page: number; pageSize: number; status?: string },
) {
  const where: Prisma.TravelPlanWhereInput = {
    userId,
    ...(input.status ? { status: input.status as never } : {}),
  };
  const [items, total] = await prisma.$transaction([
    prisma.travelPlan.findMany({
      where,
      select: planSelect,
      orderBy: { updatedAt: "desc" },
      skip: (input.page - 1) * input.pageSize,
      take: input.pageSize,
    }),
    prisma.travelPlan.count({ where }),
  ]);
  return {
    items,
    pagination: { ...input, total, pages: Math.ceil(total / input.pageSize) },
  };
}
export async function getPlan(userId: string, id: string) {
  return prisma.travelPlan.findFirst({
    where: { id, userId },
    select: planSelect,
  });
}
export async function createPlan(userId: string, input: CreateTravelPlan) {
  return prisma.travelPlan.create({
    data: {
      userId,
      ...input,
      startDate: dates(input.startDate),
      endDate: dates(input.endDate),
    },
    select: planSelect,
  });
}
export async function updatePlan(
  userId: string,
  id: string,
  input: UpdateTravelPlan,
) {
  const exists = await prisma.travelPlan.findFirst({
    where: { id, userId },
    select: { id: true },
  });
  if (!exists)
    throw new PlanError(
      "TRAVEL_PLAN_NOT_FOUND",
      "Travel plan was not found",
      404,
    );
  return prisma.travelPlan.update({
    where: { id },
    data: {
      ...input,
      startDate:
        input.startDate === undefined ? undefined : dates(input.startDate),
      endDate: input.endDate === undefined ? undefined : dates(input.endDate),
    },
    select: planSelect,
  });
}
export async function deletePlan(userId: string, id: string) {
  const result = await prisma.travelPlan.deleteMany({ where: { id, userId } });
  if (!result.count)
    throw new PlanError(
      "TRAVEL_PLAN_NOT_FOUND",
      "Travel plan was not found",
      404,
    );
}
export async function addPlanItem(
  userId: string,
  planId: string,
  input: PlanItemInput,
) {
  const plan = await prisma.travelPlan.findFirst({
    where: { id: planId, userId },
    select: { id: true, _count: { select: { items: true } } },
  });
  if (!plan)
    throw new PlanError(
      "TRAVEL_PLAN_NOT_FOUND",
      "Travel plan was not found",
      404,
    );
  const data: Prisma.TravelPlanItemUncheckedCreateInput = {
    travelPlanId: planId,
    type: input.type,
    position: plan._count.items,
    notes: input.notes,
    plannedDate: dates(input.plannedDate),
  };
  if (input.type === TravelPlanItemType.LISTING) {
    const x = await prisma.listing.findFirst({
      where: { id: input.resourceId, status: "PUBLISHED", deletedAt: null },
      select: { id: true },
    });
    if (!x)
      throw new PlanError("LISTING_UNAVAILABLE", "Listing is unavailable", 404);
    data.listingId = x.id;
  } else if (input.type === TravelPlanItemType.HOST) {
    const x = await prisma.user.findFirst({
      where: {
        id: input.resourceId,
        status: "ACTIVE",
        deletedAt: null,
        role: { in: ["HOST", "ADMIN"] },
      },
      select: { id: true },
    });
    if (!x) throw new PlanError("HOST_UNAVAILABLE", "Host is unavailable", 404);
    data.hostId = x.id;
  } else {
    data.destination = input.resourceId;
    data.province = input.province;
    data.district = input.district;
    data.municipality = input.municipality;
  }
  try {
    return await prisma.travelPlanItem.create({
      data,
      select: { id: true, type: true, position: true },
    });
  } catch (e) {
    if (e && typeof e === "object" && "code" in e && e.code === "P2002")
      throw new PlanError(
        "DUPLICATE_ITEM",
        "Item is already in this plan",
        409,
      );
    throw e;
  }
}
export async function updatePlanItem(
  userId: string,
  planId: string,
  itemId: string,
  input: {
    notes?: string | null;
    plannedDate?: string | null;
    position?: number;
  },
) {
  const item = await prisma.travelPlanItem.findFirst({
    where: { id: itemId, travelPlanId: planId, travelPlan: { userId } },
    select: { id: true },
  });
  if (!item)
    throw new PlanError("PLAN_ITEM_NOT_FOUND", "Plan item was not found", 404);
  return prisma.travelPlanItem.update({
    where: { id: itemId },
    data: {
      ...input,
      plannedDate:
        input.plannedDate === undefined ? undefined : dates(input.plannedDate),
    },
    select: {
      id: true,
      type: true,
      position: true,
      notes: true,
      plannedDate: true,
    },
  });
}
export async function removePlanItem(
  userId: string,
  planId: string,
  itemId: string,
) {
  const result = await prisma.travelPlanItem.deleteMany({
    where: { id: itemId, travelPlanId: planId, travelPlan: { userId } },
  });
  if (!result.count)
    throw new PlanError("PLAN_ITEM_NOT_FOUND", "Plan item was not found", 404);
}
export async function reorderPlanItems(
  userId: string,
  planId: string,
  itemIds: string[],
) {
  const owned = await prisma.travelPlanItem.findMany({
    where: { travelPlanId: planId, travelPlan: { userId } },
    select: { id: true },
  });
  if (
    owned.length !== itemIds.length ||
    owned.some((x) => !itemIds.includes(x.id))
  )
    throw new PlanError(
      "INVALID_REORDER",
      "Reorder must include every plan item",
      422,
    );
  await prisma.$transaction(
    itemIds.map((id, position) =>
      prisma.travelPlanItem.update({ where: { id }, data: { position } }),
    ),
  );
  return { reordered: true };
}
