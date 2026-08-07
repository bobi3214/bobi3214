import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import {
  ListingStatus,
  NotificationType,
  ReportType,
  StayRequestStatus,
  TripStatus,
} from "@/generated/prisma/enums";
import { prisma } from "@/lib/database/prisma";
import { emitNotificationsSince } from "@/features/notifications/services/notification-service";
import type {
  CreateStayRequestInput,
  EditStayRequestInput,
  RequestActionInput,
} from "../schemas/stay-request";
import {
  dateRangeValid,
  hostCanDecide,
  listingAcceptsRequests,
  stayLengthDays,
  travelerCanBeApproved,
  travelerCanCancel,
  travelerCanEdit,
} from "./request-policy";

export class StayRequestError extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

const requestSelect = {
  id: true,
  arrivalDate: true,
  departureDate: true,
  guestCount: true,
  introduction: true,
  purpose: true,
  expectedArrivalTime: true,
  travelerNotes: true,
  hostQuestion: true,
  travelerResponse: true,
  cancellationReason: true,
  status: true,
  decidedAt: true,
  cancelledAt: true,
  createdAt: true,
  updatedAt: true,
  listing: {
    select: {
      id: true,
      slug: true,
      title: true,
      city: true,
      district: true,
      province: true,
      maximumGuests: true,
      photos: {
        orderBy: { sortOrder: "asc" as const },
        take: 1,
        select: { url: true, altText: true },
      },
    },
  },
  traveler: {
    select: {
      id: true,
      name: true,
      username: true,
      image: true,
      status: true,
      profile: {
        select: {
          profilePhoto: true,
          bio: true,
          city: true,
          district: true,
          province: true,
          languages: { select: { language: { select: { name: true } } } },
          interests: { select: { interest: { select: { name: true } } } },
        },
      },
      verifications: {
        where: { status: "APPROVED" as const },
        select: { type: true },
      },
      travelerTrips: {
        where: { status: TripStatus.COMPLETED },
        select: { id: true },
        take: 20,
      },
    },
  },
  host: {
    select: {
      id: true,
      name: true,
      username: true,
      image: true,
      profile: { select: { profilePhoto: true } },
      verifications: {
        where: { status: "APPROVED" as const },
        select: { type: true },
      },
    },
  },
  trip: { select: { id: true, status: true } },
  history: {
    orderBy: { createdAt: "asc" as const },
    select: {
      id: true,
      fromStatus: true,
      toStatus: true,
      action: true,
      reason: true,
      createdAt: true,
    },
  },
} satisfies Prisma.StayRequestSelect;

const tripSelect = {
  id: true,
  arrivalDate: true,
  departureDate: true,
  guestCount: true,
  purpose: true,
  status: true,
  cancellationReason: true,
  approvedAt: true,
  completedAt: true,
  cancelledAt: true,
  createdAt: true,
  listing: {
    select: {
      slug: true,
      title: true,
      city: true,
      district: true,
      province: true,
      photos: {
        orderBy: { sortOrder: "asc" as const },
        take: 1,
        select: { url: true, altText: true },
      },
    },
  },
  traveler: { select: { id: true, name: true, username: true, image: true } },
  host: { select: { id: true, name: true, username: true, image: true } },
  guests: { select: { id: true, name: true, ageGroup: true, isPrimary: true } },
  stayRequest: {
    select: {
      id: true,
      introduction: true,
      hostQuestion: true,
      travelerResponse: true,
    },
  },
  history: {
    orderBy: { createdAt: "asc" as const },
    select: {
      id: true,
      fromStatus: true,
      toStatus: true,
      reason: true,
      createdAt: true,
    },
  },
} satisfies Prisma.TripSelect;

const asDate = (value: string) => new Date(`${value}T00:00:00.000Z`);

async function validateListing(
  tx: Prisma.TransactionClient,
  travelerId: string,
  input: CreateStayRequestInput | EditStayRequestInput,
  listingId: string,
  excludeId?: string,
) {
  const listing = await tx.listing.findFirst({
    where: {
      id: listingId,
      status: ListingStatus.PUBLISHED,
      deletedAt: null,
      host: { status: "ACTIVE", deletedAt: null },
    },
    select: {
      id: true,
      hostId: true,
      maximumGuests: true,
      availabilityStatus: true,
      availableFrom: true,
      availableUntil: true,
      availability: { select: { type: true, startDate: true, endDate: true } },
      host: {
        select: {
          profile: {
            select: {
              hostPreference: {
                select: { maximumStay: true, minimumNoticeDays: true },
              },
            },
          },
        },
      },
    },
  });
  if (!listing)
    throw new StayRequestError(
      "LISTING_UNAVAILABLE",
      "Listing is unavailable",
      404,
    );
  if (listing.hostId === travelerId)
    throw new StayRequestError(
      "OWN_LISTING",
      "You cannot request your own listing",
      403,
    );
  if (!listingAcceptsRequests(listing.availabilityStatus))
    throw new StayRequestError(
      "NOT_ACCEPTING_REQUESTS",
      "This listing is not accepting requests",
      409,
    );
  const arrival = asDate(input.arrivalDate);
  const departure = asDate(input.departureDate);
  if (!dateRangeValid(arrival, departure))
    throw new StayRequestError(
      "INVALID_DATES",
      "Choose valid future dates",
      422,
    );
  if (input.guestCount > listing.maximumGuests)
    throw new StayRequestError(
      "CAPACITY_EXCEEDED",
      `This listing accepts up to ${listing.maximumGuests} guests`,
      422,
    );
  const preferences = listing.host.profile?.hostPreference;
  const maximumStay = preferences?.maximumStay ?? 30;
  if (stayLengthDays(arrival, departure) > maximumStay)
    throw new StayRequestError(
      "MAXIMUM_STAY_EXCEEDED",
      `Maximum stay is ${maximumStay} days`,
      422,
    );
  const notice = preferences?.minimumNoticeDays ?? 0;
  if ((arrival.getTime() - Date.now()) / 86_400_000 < notice)
    throw new StayRequestError(
      "MINIMUM_NOTICE_REQUIRED",
      `This host requires ${notice} days notice`,
      422,
    );
  if (
    (listing.availableFrom && arrival < listing.availableFrom) ||
    (listing.availableUntil && departure > listing.availableUntil)
  )
    throw new StayRequestError(
      "DATES_UNAVAILABLE",
      "Dates are outside the listing availability window",
      409,
    );
  if (
    listing.availability.some(
      (range) =>
        range.type !== "AVAILABLE" &&
        range.startDate < departure &&
        range.endDate >= arrival,
    )
  )
    throw new StayRequestError(
      "DATES_UNAVAILABLE",
      "The listing is unavailable for these dates",
      409,
    );
  const overlap = await tx.stayRequest.findFirst({
    where: {
      id: excludeId ? { not: excludeId } : undefined,
      travelerId,
      listingId,
      status: { in: [StayRequestStatus.PENDING, StayRequestStatus.APPROVED] },
      arrivalDate: { lt: departure },
      departureDate: { gt: arrival },
    },
    select: { id: true },
  });
  if (overlap)
    throw new StayRequestError(
      "OVERLAPPING_REQUEST",
      "You already have an overlapping request for this listing",
      409,
    );
  return { listing, arrival, departure };
}

export async function createStayRequest(
  travelerId: string,
  input: CreateStayRequestInput,
) {
  const since = new Date();
  const result = await prisma.$transaction(
    async (tx) => {
      const { listing, arrival, departure } = await validateListing(
        tx,
        travelerId,
        input,
        input.listingId,
      );
      const request = await tx.stayRequest.create({
        data: {
          listingId: listing.id,
          travelerId,
          hostId: listing.hostId,
          arrivalDate: arrival,
          departureDate: departure,
          guestCount: input.guestCount,
          introduction: input.introduction,
          purpose: input.purpose,
          expectedArrivalTime: input.expectedArrivalTime,
          travelerNotes: input.travelerNotes,
          history: {
            create: {
              actorId: travelerId,
              toStatus: StayRequestStatus.PENDING,
              action: "REQUEST_SENT",
            },
          },
          notifications: {
            create: {
              recipientId: listing.hostId,
              type: NotificationType.STAY_REQUEST_CREATED,
              title: "New stay request",
              message: "A traveler sent a stay request.",
              url: "/dashboard/requests/received",
            },
          },
        },
        select: requestSelect,
      });
      const directKey = `${[travelerId, listing.hostId].sort().join(":")}:stay:${request.id}`;
      await tx.conversation.create({
        data: {
          directKey,
          stayRequestId: request.id,
          listingId: listing.id,
          participants: {
            create: [{ userId: travelerId }, { userId: listing.hostId }],
          },
        },
      });
      return request;
    },
    { isolationLevel: "Serializable" },
  );
  await emitNotificationsSince([result.host.id], since);
  return result;
}

export async function editStayRequest(
  id: string,
  travelerId: string,
  input: EditStayRequestInput,
) {
  return prisma.$transaction(
    async (tx) => {
      const current = await tx.stayRequest.findFirst({
        where: { id, travelerId },
        select: { id: true, listingId: true, status: true },
      });
      if (!current)
        throw new StayRequestError(
          "NOT_FOUND",
          "Stay request unavailable",
          404,
        );
      if (!travelerCanEdit(current.status))
        throw new StayRequestError(
          "REQUEST_LOCKED",
          "Only pending requests can be edited",
          409,
        );
      const { arrival, departure } = await validateListing(
        tx,
        travelerId,
        input,
        current.listingId,
        id,
      );
      return tx.stayRequest.update({
        where: { id },
        data: {
          arrivalDate: arrival,
          departureDate: departure,
          guestCount: input.guestCount,
          introduction: input.introduction,
          purpose: input.purpose,
          expectedArrivalTime: input.expectedArrivalTime,
          travelerNotes: input.travelerNotes,
          history: {
            create: {
              actorId: travelerId,
              fromStatus: StayRequestStatus.PENDING,
              toStatus: StayRequestStatus.PENDING,
              action: "REQUEST_EDITED",
            },
          },
        },
        select: requestSelect,
      });
    },
    { isolationLevel: "Serializable" },
  );
}

async function loadForAction(tx: Prisma.TransactionClient, id: string) {
  const request = await tx.stayRequest.findUnique({
    where: { id },
    select: {
      id: true,
      listingId: true,
      travelerId: true,
      hostId: true,
      arrivalDate: true,
      departureDate: true,
      guestCount: true,
      purpose: true,
      status: true,
      traveler: { select: { name: true, status: true, deletedAt: true } },
      listing: {
        select: {
          availabilityStatus: true,
          availability: {
            select: { type: true, startDate: true, endDate: true },
          },
        },
      },
      trip: { select: { id: true, status: true } },
    },
  });
  if (!request)
    throw new StayRequestError("NOT_FOUND", "Stay request unavailable", 404);
  return request;
}

export async function actOnStayRequest(
  id: string,
  actorId: string,
  input: RequestActionInput,
) {
  const since = new Date();
  const result = await prisma.$transaction(
    async (tx) => {
      const request = await loadForAction(tx, id);
      const isHost = request.hostId === actorId;
      const isTraveler = request.travelerId === actorId;
      if (!isHost && !isTraveler)
        throw new StayRequestError(
          "NOT_FOUND",
          "Stay request unavailable",
          404,
        );
      if (input.action === "approve") {
        if (!isHost)
          throw new StayRequestError(
            "FORBIDDEN",
            "Only the listing host can approve",
            403,
          );
        if (!hostCanDecide(request.status))
          throw new StayRequestError(
            "REQUEST_LOCKED",
            "This request has already been decided",
            409,
          );
        if (
          !travelerCanBeApproved(
            request.traveler.status,
            request.traveler.deletedAt,
          )
        )
          throw new StayRequestError(
            "TRAVELER_UNAVAILABLE",
            "This traveler cannot be approved",
            409,
          );
        if (
          !listingAcceptsRequests(request.listing.availabilityStatus) ||
          request.listing.availability.some(
            (range) =>
              range.type !== "AVAILABLE" &&
              range.startDate < request.departureDate &&
              range.endDate >= request.arrivalDate,
          )
        )
          throw new StayRequestError(
            "DATES_UNAVAILABLE",
            "The listing is unavailable for these dates",
            409,
          );
        const occupied = await tx.trip.findFirst({
          where: {
            listingId: request.listingId,
            status: { in: [TripStatus.UPCOMING, TripStatus.ACTIVE] },
            arrivalDate: { lt: request.departureDate },
            departureDate: { gt: request.arrivalDate },
          },
          select: { id: true },
        });
        if (occupied)
          throw new StayRequestError(
            "DATES_UNAVAILABLE",
            "Another approved trip overlaps these dates",
            409,
          );
        const trip = await tx.trip.create({
          data: {
            stayRequestId: request.id,
            listingId: request.listingId,
            travelerId: request.travelerId,
            hostId: request.hostId,
            arrivalDate: request.arrivalDate,
            departureDate: request.departureDate,
            guestCount: request.guestCount,
            purpose: request.purpose,
            guests: {
              create: Array.from(
                { length: request.guestCount },
                (_, index) => ({
                  userId: index === 0 ? request.travelerId : undefined,
                  name:
                    index === 0
                      ? (request.traveler.name ?? "Primary traveler")
                      : `Guest ${index + 1}`,
                  isPrimary: index === 0,
                }),
              ),
            },
            history: { create: { actorId, toStatus: TripStatus.UPCOMING } },
          },
          select: { id: true },
        });
        await tx.conversation.updateMany({
          where: { stayRequestId: request.id },
          data: { tripId: trip.id },
        });
        await tx.stayRequest.update({
          where: { id },
          data: {
            status: StayRequestStatus.APPROVED,
            decidedAt: new Date(),
            history: {
              create: {
                actorId,
                fromStatus: StayRequestStatus.PENDING,
                toStatus: StayRequestStatus.APPROVED,
                action: "REQUEST_APPROVED",
              },
            },
            notifications: {
              create: [
                {
                  recipientId: request.travelerId,
                  type: NotificationType.STAY_REQUEST_APPROVED,
                  title: "Stay request approved",
                  message: "Your host approved the stay request.",
                  url: `/dashboard/trips`,
                  tripId: trip.id,
                },
                {
                  recipientId: request.travelerId,
                  type: NotificationType.TRIP_UPCOMING,
                  title: "Upcoming stay scheduled",
                  message:
                    "Your approved stay is now available in upcoming trips.",
                  url: `/dashboard/trips/${trip.id}`,
                  tripId: trip.id,
                },
              ],
            },
          },
        });
      } else if (input.action === "decline") {
        if (!isHost)
          throw new StayRequestError(
            "FORBIDDEN",
            "Only the listing host can decline",
            403,
          );
        if (!hostCanDecide(request.status))
          throw new StayRequestError(
            "REQUEST_LOCKED",
            "This request has already been decided",
            409,
          );
        await tx.stayRequest.update({
          where: { id },
          data: {
            status: StayRequestStatus.DECLINED,
            decidedAt: new Date(),
            history: {
              create: {
                actorId,
                fromStatus: request.status,
                toStatus: StayRequestStatus.DECLINED,
                action: "REQUEST_DECLINED",
                reason: input.reason,
              },
            },
            notifications: {
              create: {
                recipientId: request.travelerId,
                type: NotificationType.STAY_REQUEST_DECLINED,
                title: "Stay request declined",
                message: "The host declined this stay request.",
                url: "/dashboard/requests/sent",
              },
            },
          },
        });
      } else if (input.action === "clarify") {
        if (!isHost || !hostCanDecide(request.status))
          throw new StayRequestError(
            "FORBIDDEN",
            "Only the host can ask about a pending request",
            403,
          );
        await tx.stayRequest.update({
          where: { id },
          data: {
            hostQuestion: input.message,
            history: {
              create: {
                actorId,
                fromStatus: request.status,
                toStatus: request.status,
                action: "CLARIFICATION_REQUESTED",
              },
            },
            notifications: {
              create: {
                recipientId: request.travelerId,
                type: NotificationType.BOOKING_UPDATE,
                title: "Host asked a question",
                message: "Your host needs more information before deciding.",
                url: `/dashboard/requests/sent`,
              },
            },
          },
        });
      } else if (input.action === "respond") {
        if (!isTraveler || !hostCanDecide(request.status))
          throw new StayRequestError(
            "FORBIDDEN",
            "Only the traveler can respond to a pending request",
            403,
          );
        await tx.stayRequest.update({
          where: { id },
          data: {
            travelerResponse: input.message,
            history: {
              create: {
                actorId,
                fromStatus: request.status,
                toStatus: request.status,
                action: "CLARIFICATION_ANSWERED",
              },
            },
            notifications: {
              create: {
                recipientId: request.hostId,
                type: NotificationType.BOOKING_UPDATE,
                title: "Traveler replied",
                message: "The traveler answered your stay request question.",
                url: "/dashboard/requests/received",
              },
            },
          },
        });
      } else if (input.action === "cancel") {
        if (
          isTraveler &&
          !travelerCanCancel(request.status, request.arrivalDate)
        )
          throw new StayRequestError(
            "CANCELLATION_NOT_ALLOWED",
            "This stay can no longer be cancelled by the traveler",
            409,
          );
        if (isHost && request.status !== StayRequestStatus.APPROVED)
          throw new StayRequestError(
            "CANCELLATION_NOT_ALLOWED",
            "Hosts can cancel only approved stays",
            409,
          );
        const next = isHost
          ? StayRequestStatus.CANCELLED_BY_HOST
          : StayRequestStatus.CANCELLED_BY_TRAVELER;
        await tx.stayRequest.update({
          where: { id },
          data: {
            status: next,
            cancellationReason: input.reason,
            cancelledAt: new Date(),
            history: {
              create: {
                actorId,
                fromStatus: request.status,
                toStatus: next,
                action: "REQUEST_CANCELLED",
                reason: input.reason,
              },
            },
          },
        });
        if (request.trip)
          await tx.trip.update({
            where: { id: request.trip.id },
            data: {
              status: TripStatus.CANCELLED,
              cancellationReason: input.reason,
              cancelledAt: new Date(),
              history: {
                create: {
                  actorId,
                  fromStatus: request.trip.status,
                  toStatus: TripStatus.CANCELLED,
                  reason: input.reason,
                },
              },
            },
          });
        await tx.notification.create({
          data: {
            recipientId: isHost ? request.travelerId : request.hostId,
            type: NotificationType.STAY_REQUEST_CANCELLED,
            title: "Stay cancelled",
            message: "An approved or pending stay was cancelled.",
            url: "/dashboard/trips",
            stayRequestId: request.id,
            tripId: request.trip?.id,
          },
        });
      } else if (input.action === "complete") {
        if (
          !isHost ||
          request.status !== StayRequestStatus.APPROVED ||
          !request.trip
        )
          throw new StayRequestError(
            "FORBIDDEN",
            "Only the host can complete an approved stay",
            403,
          );
        if (new Date() < request.departureDate)
          throw new StayRequestError(
            "TOO_EARLY",
            "The stay can be completed after departure",
            409,
          );
        await tx.stayRequest.update({
          where: { id },
          data: {
            status: StayRequestStatus.COMPLETED,
            history: {
              create: {
                actorId,
                fromStatus: request.status,
                toStatus: StayRequestStatus.COMPLETED,
                action: "STAY_COMPLETED",
              },
            },
          },
        });
        await tx.trip.update({
          where: { id: request.trip.id },
          data: {
            status: TripStatus.COMPLETED,
            completedAt: new Date(),
            history: {
              create: {
                actorId,
                fromStatus: request.trip.status,
                toStatus: TripStatus.COMPLETED,
              },
            },
            notifications: {
              create: [
                {
                  recipientId: request.travelerId,
                  type: NotificationType.TRIP_COMPLETED,
                  title: "Stay completed",
                  message: "Your Atithi stay has been marked complete.",
                  url: `/dashboard/trips/${request.trip.id}`,
                },
                {
                  recipientId: request.travelerId,
                  type: NotificationType.REVIEW_REMINDER,
                  title: "Review your host",
                  message:
                    "Share feedback about your completed stay when reviews become available.",
                  url: `/dashboard/trips/${request.trip.id}`,
                },
                {
                  recipientId: request.hostId,
                  type: NotificationType.REVIEW_REMINDER,
                  title: "Review your traveler",
                  message:
                    "Share feedback about your completed stay when reviews become available.",
                  url: `/dashboard/trips/${request.trip.id}`,
                },
              ],
            },
          },
        });
      } else if (input.action === "report") {
        if (!isHost)
          throw new StayRequestError(
            "FORBIDDEN",
            "Only the host can report this traveler",
            403,
          );
        await tx.report.create({
          data: {
            reporterId: actorId,
            type: ReportType.USER,
            reason: input.reason.slice(0, 200),
            details: input.reason,
            targetUserId: request.travelerId,
          },
        });
      }
      return tx.stayRequest.findUniqueOrThrow({
        where: { id },
        select: requestSelect,
      });
    },
    { isolationLevel: "Serializable" },
  );
  await emitNotificationsSince([result.traveler.id, result.host.id], since);
  return result;
}

export async function withdrawStayRequest(id: string, travelerId: string) {
  return actOnStayRequest(id, travelerId, {
    action: "cancel",
    reason: "Request withdrawn by traveler",
  });
}

export async function listStayRequests(
  userId: string,
  role: string,
  input: { page: number; pageSize: number; scope: string; status?: string },
) {
  const scope =
    input.scope === "sent"
      ? { travelerId: userId }
      : input.scope === "received"
        ? { hostId: userId }
        : role === "HOST" || role === "ADMIN"
          ? { OR: [{ travelerId: userId }, { hostId: userId }] }
          : { travelerId: userId };
  const where: Prisma.StayRequestWhereInput = {
    ...scope,
    status:
      input.status &&
      Object.values(StayRequestStatus).includes(
        input.status as StayRequestStatus,
      )
        ? (input.status as StayRequestStatus)
        : undefined,
  };
  const [items, total] = await prisma.$transaction([
    prisma.stayRequest.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (input.page - 1) * input.pageSize,
      take: input.pageSize,
      select: requestSelect,
    }),
    prisma.stayRequest.count({ where }),
  ]);
  return {
    items,
    pagination: { ...input, total, pages: Math.ceil(total / input.pageSize) },
  };
}

export async function getStayRequest(id: string, userId: string) {
  return prisma.stayRequest.findFirst({
    where: { id, OR: [{ travelerId: userId }, { hostId: userId }] },
    select: requestSelect,
  });
}

export async function listTrips(
  userId: string,
  input: { page: number; pageSize: number; view: string },
) {
  const today = new Date();
  const viewWhere: Prisma.TripWhereInput =
    input.view === "upcoming"
      ? {
          status: { in: [TripStatus.UPCOMING, TripStatus.ACTIVE] },
          departureDate: { gte: today },
        }
      : input.view === "past"
        ? {
            OR: [
              { status: TripStatus.COMPLETED },
              {
                departureDate: { lt: today },
                status: { not: TripStatus.CANCELLED },
              },
            ],
          }
        : input.view === "cancelled"
          ? { status: TripStatus.CANCELLED }
          : {};
  const where: Prisma.TripWhereInput = {
    OR: [{ travelerId: userId }, { hostId: userId }],
    ...viewWhere,
  };
  const [items, total] = await prisma.$transaction([
    prisma.trip.findMany({
      where,
      orderBy: { arrivalDate: "desc" },
      skip: (input.page - 1) * input.pageSize,
      take: input.pageSize,
      select: tripSelect,
    }),
    prisma.trip.count({ where }),
  ]);
  return {
    items,
    pagination: { ...input, total, pages: Math.ceil(total / input.pageSize) },
  };
}

export async function getTrip(id: string, userId: string) {
  return prisma.trip.findFirst({
    where: { id, OR: [{ travelerId: userId }, { hostId: userId }] },
    select: tripSelect,
  });
}
