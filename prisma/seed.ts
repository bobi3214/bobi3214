import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";

import {
  AvailabilityType,
  BookingStatus,
  Gender,
  HostingStatus,
  LanguageProficiency,
  ListingStatus,
  ListingType,
  ListingAvailabilityStatus,
  MessageType,
  NotificationType,
  PrismaClient,
  ReviewType,
  UserRole,
  UserStatus,
  TravelStyle,
  VerificationStatus,
  VerificationType,
} from "../generated/prisma/client";
import { hashPassword } from "../lib/security/password";

const connectionString = process.env.DATABASE_URL;

if (!connectionString)
  throw new Error("DATABASE_URL is required to seed the database.");

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

const users = [
  [
    "seed-demo-admin",
    "admin@atithi.test",
    "Atithi Admin",
    "atithi-admin",
    UserRole.ADMIN,
    "Kathmandu",
    Gender.PREFER_NOT_TO_SAY,
  ],
  [
    "seed-demo-traveler",
    "traveler@atithi.test",
    "Demo Traveler",
    "demo-traveler",
    UserRole.TRAVELER,
    "Kathmandu",
    Gender.PREFER_NOT_TO_SAY,
  ],
  [
    "seed-demo-host",
    "host@atithi.test",
    "Demo Host",
    "demo-host",
    UserRole.HOST,
    "Pokhara",
    Gender.PREFER_NOT_TO_SAY,
  ],
  [
    "seed-admin",
    "admin@atithi.local",
    "Atithi Admin",
    "admin",
    UserRole.ADMIN,
    "Kathmandu",
    Gender.PREFER_NOT_TO_SAY,
  ],
  [
    "seed-traveler-1",
    "asha@atithi.local",
    "Asha Rai",
    "asha-rai",
    UserRole.TRAVELER,
    "Lalitpur",
    Gender.FEMALE,
  ],
  [
    "seed-traveler-2",
    "bikash@atithi.local",
    "Bikash Thapa",
    "bikash-thapa",
    UserRole.TRAVELER,
    "Bhaktapur",
    Gender.MALE,
  ],
  [
    "seed-traveler-3",
    "maya@atithi.local",
    "Maya Gurung",
    "maya-gurung",
    UserRole.TRAVELER,
    "Chitwan",
    Gender.FEMALE,
  ],
  [
    "seed-host-1",
    "nima@atithi.local",
    "Nima Sherpa",
    "nima-sherpa",
    UserRole.HOST,
    "Kathmandu",
    Gender.MALE,
  ],
  [
    "seed-host-2",
    "sarita@atithi.local",
    "Sarita Karki",
    "sarita-karki",
    UserRole.HOST,
    "Pokhara",
    Gender.FEMALE,
  ],
  [
    "seed-host-3",
    "prabin@atithi.local",
    "Prabin Shrestha",
    "prabin-shrestha",
    UserRole.HOST,
    "Bhaktapur",
    Gender.MALE,
  ],
] as const;

const nepalLocations: Record<
  string,
  { province: string; district: string; municipality: string }
> = {
  Kathmandu: {
    province: "Bagmati Province",
    district: "Kathmandu",
    municipality: "Kathmandu Metropolitan City",
  },
  Lalitpur: {
    province: "Bagmati Province",
    district: "Lalitpur",
    municipality: "Lalitpur Metropolitan City",
  },
  Bhaktapur: {
    province: "Bagmati Province",
    district: "Bhaktapur",
    municipality: "Bhaktapur Municipality",
  },
  Chitwan: {
    province: "Bagmati Province",
    district: "Chitwan",
    municipality: "Bharatpur Metropolitan City",
  },
  Pokhara: {
    province: "Gandaki Province",
    district: "Kaski",
    municipality: "Pokhara Metropolitan City",
  },
};

const amenityNames = [
  "Wi-Fi",
  "Private room",
  "Shared room",
  "Kitchen",
  "Parking",
  "Hot water",
  "Workspace",
  "Pet friendly",
  "Wheelchair accessible",
  "Washing machine",
  "Hot shower",
  "Drinking water",
  "Breakfast",
  "Lunch",
  "Dinner",
  "Heating",
  "Fan",
  "Solar backup",
  "Electricity backup",
  "Balcony",
  "Garden",
  "Mountain view",
  "Lake view",
  "River view",
  "Trekking guide available",
  "Local guide available",
  "Airport pickup",
  "Bus pickup",
  "Bike parking",
] as const;

const listings = [
  [
    "seed-listing-1",
    "seed-host-1",
    "Apartment in Kathmandu",
    "Kathmandu",
    "A peaceful family home within walking distance of Boudhanath.",
    27.7215,
    85.3616,
  ],
  [
    "seed-listing-2",
    "seed-host-1",
    "Trekking Lodge in Namche Bazaar",
    "Namche Bazaar",
    "A fictional trekking lodge offering a warm common room and mountain hospitality.",
    27.8069,
    86.714,
  ],
  [
    "seed-listing-3",
    "seed-host-2",
    "Lakeside Guest Room in Pokhara",
    "Pokhara",
    "A bright guest room near Phewa Lake, shared with a welcoming family.",
    28.2096,
    83.9588,
  ],
  [
    "seed-listing-4",
    "seed-host-2",
    "Mountain View Homestay in Dhampus",
    "Dhampus",
    "A calm hillside homestay with mountain views and shared family meals.",
    28.295,
    83.817,
  ],
  [
    "seed-listing-5",
    "seed-host-3",
    "Village Homestay in Ghandruk",
    "Ghandruk",
    "A village home introducing guests to local food, trails, and everyday life.",
    28.377,
    83.807,
  ],
  [
    "seed-listing-6",
    "seed-host-3",
    "Farm Stay in Bandipur",
    "Bandipur",
    "A fictional working farm stay with gardens, local meals, and hill-town walks.",
    27.938,
    84.406,
  ],
  [
    "seed-listing-7",
    "seed-host-2",
    "Family Homestay in Pokhara",
    "Pokhara",
    "A family home focused on respectful cultural exchange near Pokhara.",
    28.2096,
    83.9588,
  ],
  [
    "seed-listing-8",
    "seed-host-3",
    "Eco Lodge in Chitwan",
    "Chitwan",
    "A fictional eco lodge near community forests and nature experiences.",
    27.5291,
    84.3542,
  ],
] as const;

const listingLocations: Record<
  string,
  { province: string; district: string; municipality: string }
> = {
  Kathmandu: {
    province: "Bagmati Province",
    district: "Kathmandu",
    municipality: "Kathmandu Metropolitan City",
  },
  Pokhara: {
    province: "Gandaki Province",
    district: "Kaski",
    municipality: "Pokhara Metropolitan City",
  },
  Dhampus: {
    province: "Gandaki Province",
    district: "Kaski",
    municipality: "Machhapuchchhre Rural Municipality",
  },
  Ghandruk: {
    province: "Gandaki Province",
    district: "Kaski",
    municipality: "Annapurna Rural Municipality",
  },
  Bandipur: {
    province: "Gandaki Province",
    district: "Tanahun",
    municipality: "Bandipur Rural Municipality",
  },
  "Namche Bazaar": {
    province: "Koshi Province",
    district: "Solukhumbu",
    municipality: "Khumbu Pasang Lhamu Rural Municipality",
  },
  Chitwan: {
    province: "Bagmati Province",
    district: "Chitwan",
    municipality: "Ratnanagar Municipality",
  },
};

async function main() {
  const demoPasswordHash = await hashPassword("AtithiDemo@123");
  await prisma.$transaction(async (tx) => {
    for (const [id, email, name, username, role, city, gender] of users) {
      await tx.user.upsert({
        where: { id },
        update: {
          email,
          name,
          username,
          role,
          status: UserStatus.ACTIVE,
          emailVerified: new Date("2026-01-01T00:00:00.000Z"),
          passwordHash: [
            "seed-demo-admin",
            "seed-demo-traveler",
            "seed-demo-host",
          ].includes(id)
            ? demoPasswordHash
            : undefined,
        },
        create: {
          id,
          email,
          name,
          username,
          role,
          status: UserStatus.ACTIVE,
          emailVerified: new Date("2026-01-01T00:00:00.000Z"),
          passwordHash: [
            "seed-demo-admin",
            "seed-demo-traveler",
            "seed-demo-host",
          ].includes(id)
            ? demoPasswordHash
            : null,
          profile: {
            create: {
              bio: `${name} enjoys meaningful cultural exchange and responsible travel.`,
              city,
              country: "Nepal",
              gender,
              occupation:
                role === UserRole.HOST ? "Community host" : "Traveler",
              hostingStatus:
                role === UserRole.HOST
                  ? HostingStatus.ACCEPTING_GUESTS
                  : HostingStatus.NOT_HOSTING,
              profilePhoto: null,
            },
          },
        },
      });
    }

    const languages = [
      ["seed-lang-ne", "Nepali", "ne"],
      ["seed-lang-en", "English", "en"],
      ["seed-lang-new", "Nepal Bhasa", "new"],
      ["seed-lang-hi", "Hindi", "hi"],
      ["seed-lang-mai", "Maithili", "mai"],
      ["seed-lang-bho", "Bhojpuri", "bho"],
      ["seed-lang-es", "Spanish", "es"],
      ["seed-lang-fr", "French", "fr"],
      ["seed-lang-tharu", "Tharu", "tharu"],
      ["seed-lang-tamang", "Tamang", "taj"],
      ["seed-lang-gurung", "Gurung", "gvr"],
      ["seed-lang-magar", "Magar", "mgp"],
      ["seed-lang-sherpa", "Sherpa", "xsr"],
      ["seed-lang-rai", "Rai", "rai"],
      ["seed-lang-limbu", "Limbu", "lif"],
      ["seed-lang-doteli", "Doteli", "dty"],
      ["seed-lang-awadhi", "Awadhi", "awa"],
      ["seed-lang-ur", "Urdu", "ur"],
      ["seed-lang-bo", "Tibetan", "bo"],
      ["seed-lang-de", "German", "de"],
      ["seed-lang-zh", "Chinese", "zh"],
      ["seed-lang-ja", "Japanese", "ja"],
      ["seed-lang-ko", "Korean", "ko"],
    ] as const;
    for (const [id, name, code] of languages) {
      await tx.language.upsert({
        where: { id },
        update: { name, code },
        create: { id, name, code },
      });
    }

    const interests = [
      ["seed-interest-hiking", "Hiking", "hiking"],
      ["seed-interest-food", "Local food", "local-food"],
      ["seed-interest-culture", "Culture", "culture"],
      ["seed-interest-photo", "Photography", "photography"],
      ["seed-interest-travel", "Travel", "travel"],
      ["seed-interest-trekking", "Trekking", "trekking"],
      ["seed-interest-music", "Music", "music"],
      ["seed-interest-tech", "Technology", "technology"],
      ["seed-interest-volunteering", "Volunteering", "volunteering"],
      ["seed-interest-sports", "Sports", "sports"],
      ["seed-interest-books", "Books", "books"],
      ["seed-interest-movies", "Movies", "movies"],
      ["seed-interest-nature", "Nature", "nature"],
      ["seed-interest-languages", "Languages", "languages"],
      ["seed-interest-meditation", "Meditation", "meditation"],
      ["seed-interest-adventure", "Adventure", "adventure"],
      ["seed-interest-mountaineering", "Mountaineering", "mountaineering"],
      ["seed-interest-camping", "Camping", "camping"],
      ["seed-interest-backpacking", "Backpacking", "backpacking"],
      ["seed-interest-village", "Village tourism", "village-tourism"],
      ["seed-interest-homestay", "Homestay culture", "homestay-culture"],
      ["seed-interest-festivals", "Local festivals", "local-festivals"],
      ["seed-interest-yoga", "Yoga", "yoga"],
      ["seed-interest-buddhism", "Buddhism", "buddhism"],
      ["seed-interest-hindu", "Hindu culture", "hindu-culture"],
      ["seed-interest-community", "Community service", "community-service"],
      ["seed-interest-folk", "Folk music", "folk-music"],
      ["seed-interest-dance", "Traditional dance", "traditional-dance"],
      ["seed-interest-history", "History", "history"],
      ["seed-interest-architecture", "Architecture", "architecture"],
      ["seed-interest-temples", "Temples", "temples"],
      ["seed-interest-monasteries", "Monasteries", "monasteries"],
      ["seed-interest-education", "Education", "education"],
      ["seed-interest-agriculture", "Agriculture", "agriculture"],
      [
        "seed-interest-sustainable",
        "Sustainable tourism",
        "sustainable-tourism",
      ],
      ["seed-interest-cycling", "Cycling", "cycling"],
      ["seed-interest-paragliding", "Paragliding", "paragliding"],
      ["seed-interest-rafting", "Rafting", "rafting"],
      ["seed-interest-motorbike", "Motorbike travel", "motorbike-travel"],
      ["seed-interest-football", "Football", "football"],
      ["seed-interest-cricket", "Cricket", "cricket"],
    ] as const;
    for (const [id, name, slug] of interests) {
      await tx.interest.upsert({
        where: { id },
        update: { name, slug },
        create: { id, name, slug },
      });
    }

    await tx.profile.updateMany({
      where: { profilePhoto: { startsWith: "/placeholders/profiles/" } },
      data: { profilePhoto: null },
    });
    const profiles = await tx.profile.findMany({
      where: {
        userId: {
          startsWith: "seed-",
          not: "seed-incomplete-profile",
        },
      },
      select: { id: true, userId: true },
    });
    for (const profile of profiles) {
      const seededUser = users.find(([id]) => id === profile.userId);
      const location = seededUser ? nepalLocations[seededUser[5]] : undefined;
      if (location)
        await tx.profile.update({
          where: { id: profile.id },
          data: {
            country: "Nepal",
            timezone: "Asia/Kathmandu",
            city: seededUser?.[5],
            ...location,
          },
        });
      await tx.userLanguage.upsert({
        where: {
          profileId_languageId: {
            profileId: profile.id,
            languageId: "seed-lang-ne",
          },
        },
        update: { proficiency: LanguageProficiency.NATIVE, isNative: true },
        create: {
          profileId: profile.id,
          languageId: "seed-lang-ne",
          proficiency: LanguageProficiency.NATIVE,
          isNative: true,
        },
      });
      await tx.userLanguage.upsert({
        where: {
          profileId_languageId: {
            profileId: profile.id,
            languageId: "seed-lang-en",
          },
        },
        update: { proficiency: LanguageProficiency.CONVERSATIONAL },
        create: {
          profileId: profile.id,
          languageId: "seed-lang-en",
          proficiency: LanguageProficiency.CONVERSATIONAL,
        },
      });
      await tx.userInterest.upsert({
        where: {
          profileId_interestId: {
            profileId: profile.id,
            interestId: "seed-interest-culture",
          },
        },
        update: {},
        create: { profileId: profile.id, interestId: "seed-interest-culture" },
      });
      await tx.profilePrivacy.upsert({
        where: { profileId: profile.id },
        update: {},
        create: { profileId: profile.id },
      });
      await tx.travelPreference.upsert({
        where: { profileId: profile.id },
        update: {},
        create: {
          profileId: profile.id,
          preferredDestinations: "Himalayan towns and South Asia",
          travelStyle: TravelStyle.CULTURAL_TRAVELER,
          tripPace: "Slow",
          preferredActivities: "Local food, walking, and cultural exchange",
          communicationStyle: "Clear and friendly",
          maximumStayDays: 14,
        },
      });
      if (profile.userId.includes("host")) {
        await tx.hostPreference.upsert({
          where: { profileId: profile.id },
          update: {},
          create: {
            profileId: profile.id,
            preferredGuestCount: 2,
            minimumNoticeDays: 3,
            maximumStay: 7,
            preferredGuests: "Respectful travelers interested in local life",
            houseRules:
              "Communicate plans, respect shared spaces, and keep quiet after 10 PM.",
          },
        });
      }
      await tx.socialLink.upsert({
        where: {
          profileId_platform: { profileId: profile.id, platform: "WEBSITE" },
        },
        update: { url: "https://example.com/atithi-member" },
        create: {
          profileId: profile.id,
          platform: "WEBSITE",
          url: "https://example.com/atithi-member",
        },
      });
    }

    await tx.user.upsert({
      where: { id: "seed-incomplete-profile" },
      update: {
        email: "new-member@atithi.test",
        name: "New Atithi Member",
        username: "new-atithi-member",
        role: UserRole.TRAVELER,
        status: UserStatus.ACTIVE,
        emailVerified: new Date("2026-01-01T00:00:00.000Z"),
      },
      create: {
        id: "seed-incomplete-profile",
        email: "new-member@atithi.test",
        name: "New Atithi Member",
        username: "new-atithi-member",
        role: UserRole.TRAVELER,
        status: UserStatus.ACTIVE,
        emailVerified: new Date("2026-01-01T00:00:00.000Z"),
        profile: { create: { privacy: { create: {} } } },
      },
    });

    for (const name of amenityNames) {
      const slug = name.toLowerCase().replaceAll(" ", "-");
      await tx.amenity.upsert({
        where: { slug },
        update: { name },
        create: { name, slug },
      });
    }

    const amenities = await tx.amenity.findMany({
      orderBy: { slug: "asc" },
      take: 5,
    });
    await tx.listingPhoto.deleteMany({
      where: { url: { startsWith: "/placeholders/listings/" } },
    });
    for (const [
      index,
      [id, hostId, title, city, description, latitude, longitude],
    ] of listings.entries()) {
      const location = listingLocations[city];
      const slug = `${title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")}-${id}`;
      const type = title.includes("Lodge")
        ? ListingType.TREKKING_LODGE
        : title.includes("Farm")
          ? ListingType.FARM_STAY
          : title.includes("Apartment")
            ? ListingType.APARTMENT
            : title.includes("Guest Room")
              ? ListingType.GUEST_ROOM
              : ListingType.HOMESTAY;
      await tx.listing.upsert({
        where: { id },
        update: {
          title,
          slug,
          summary: description,
          description,
          city,
          hostId,
          type,
          province: location?.province,
          district: location?.district,
          municipality: location?.municipality,
          generalArea: `${city} community area`,
          region:
            city === "Chitwan"
              ? "Terai"
              : city === "Namche Bazaar"
                ? "Himalayan"
                : "Hill",
          tourismTags: title.includes("Trekking")
            ? ["TREKKING", "MOUNTAINS", "ADVENTURE"]
            : city === "Chitwan"
              ? ["WILDLIFE", "NATIONAL_PARKS"]
              : city === "Pokhara"
                ? ["LAKES", "ADVENTURE", "BACKPACKING"]
                : ["CULTURAL_TOURISM", "VILLAGE_TOURISM"],
          approximateLatitude: latitude,
          approximateLongitude: longitude,
          trekkingGuideAvailable:
            title.includes("Trekking") || city === "Ghandruk",
          localGuideAvailable: index % 2 === 0,
          womenFriendly: true,
          familyFriendly: true,
          viewCount: (index + 1) * 17,
          availabilityStatus: ListingAvailabilityStatus.ACCEPTING_GUESTS,
        },
        create: {
          id,
          hostId,
          title,
          slug,
          summary: description,
          type,
          description,
          country: "Nepal",
          province: location?.province,
          district: location?.district,
          municipality: location?.municipality,
          city,
          generalArea: `${city} community area`,
          region:
            city === "Chitwan"
              ? "Terai"
              : city === "Namche Bazaar"
                ? "Himalayan"
                : "Hill",
          tourismTags: title.includes("Trekking")
            ? ["TREKKING", "MOUNTAINS", "ADVENTURE"]
            : city === "Chitwan"
              ? ["WILDLIFE", "NATIONAL_PARKS"]
              : city === "Pokhara"
                ? ["LAKES", "ADVENTURE", "BACKPACKING"]
                : ["CULTURAL_TOURISM", "VILLAGE_TOURISM"],
          approximateLatitude: latitude,
          approximateLongitude: longitude,
          privateAddress: `Private seeded address ${index + 1}`,
          capacity: 2,
          maximumGuests: index % 2 === 0 ? 2 : 3,
          bedrooms: 1,
          beds: 2,
          bathrooms: 1,
          houseDescription: "A lived-in family home with shared common spaces.",
          status: ListingStatus.PUBLISHED,
          publishedAt: new Date(
            `2026-01-${String(index + 2).padStart(2, "0")}T00:00:00.000Z`,
          ),
          availabilityStatus: ListingAvailabilityStatus.ACCEPTING_GUESTS,
          firstAidAvailable: true,
          familyFriendly: true,
          womenFriendly: true,
          trekkingGuideAvailable:
            title.includes("Trekking") || city === "Ghandruk",
          localGuideAvailable: index % 2 === 0,
          viewCount: (index + 1) * 17,
          publicTransportAvailable: true,
        },
      });
      await tx.listingPhoto.upsert({
        where: { listingId_sortOrder: { listingId: id, sortOrder: 0 } },
        update: {
          url: "/og-phase4.png",
          altText: `${title} demonstration cover`,
          isCover: true,
        },
        create: {
          listingId: id,
          url: "/og-phase4.png",
          altText: `${title} demonstration cover`,
          sortOrder: 0,
          isCover: true,
        },
      });
      for (const amenity of amenities.slice(0, 3 + (index % 3))) {
        await tx.listingAmenity.upsert({
          where: {
            listingId_amenityId: { listingId: id, amenityId: amenity.id },
          },
          update: {},
          create: { listingId: id, amenityId: amenity.id },
        });
      }
      for (const languageId of ["seed-lang-ne", "seed-lang-en"]) {
        await tx.listingLanguage.upsert({
          where: { listingId_languageId: { listingId: id, languageId } },
          update: {},
          create: { listingId: id, languageId },
        });
      }
      const rules = [
        "Respect shared family spaces and local customs.",
        "Communicate arrival plans before traveling to the home.",
      ];
      for (const [sortOrder, rule] of rules.entries()) {
        await tx.listingRule.upsert({
          where: { listingId_sortOrder: { listingId: id, sortOrder } },
          update: { rule },
          create: { listingId: id, sortOrder, rule },
        });
      }
      await tx.nearbyAttraction.upsert({
        where: { id: `${id}-attraction` },
        update: {
          name: `${city} local cultural area`,
          type: "Cultural site",
          distance: "Nearby",
        },
        create: {
          id: `${id}-attraction`,
          listingId: id,
          name: `${city} local cultural area`,
          type: "Cultural site",
          distance: "Nearby",
        },
      });
      await tx.availability.upsert({
        where: { id: `${id}-availability` },
        update: {
          startDate: new Date("2026-09-01"),
          endDate: new Date("2026-12-31"),
        },
        create: {
          id: `${id}-availability`,
          listingId: id,
          type: AvailabilityType.AVAILABLE,
          startDate: new Date("2026-09-01"),
          endDate: new Date("2026-12-31"),
          hostNotes: "Confirm at least three days ahead.",
        },
      });
    }

    await tx.wishlist.upsert({
      where: {
        userId_listingId: {
          userId: "seed-traveler-1",
          listingId: "seed-listing-3",
        },
      },
      update: {},
      create: { userId: "seed-traveler-1", listingId: "seed-listing-3" },
    });

    await tx.booking.upsert({
      where: { id: "seed-booking-1" },
      update: { status: BookingStatus.COMPLETED },
      create: {
        id: "seed-booking-1",
        travelerId: "seed-traveler-1",
        hostId: "seed-host-2",
        listingId: "seed-listing-3",
        startDate: new Date("2026-02-10"),
        endDate: new Date("2026-02-13"),
        guestCount: 1,
        introduction: "I would love to learn about life in Pokhara.",
        status: BookingStatus.COMPLETED,
        approvedAt: new Date("2026-01-20"),
      },
    });
    await tx.booking.upsert({
      where: { id: "seed-booking-2" },
      update: { status: BookingStatus.PENDING },
      create: {
        id: "seed-booking-2",
        travelerId: "seed-traveler-2",
        hostId: "seed-host-3",
        listingId: "seed-listing-5",
        startDate: new Date("2026-10-05"),
        endDate: new Date("2026-10-08"),
        guestCount: 2,
        introduction: "We are interested in Bhaktapur's craft traditions.",
        status: BookingStatus.PENDING,
      },
    });

    await tx.conversation.upsert({
      where: { id: "seed-conversation-1" },
      update: {},
      create: { id: "seed-conversation-1", bookingId: "seed-booking-1" },
    });
    for (const userId of ["seed-traveler-1", "seed-host-2"]) {
      await tx.conversationParticipant.upsert({
        where: {
          conversationId_userId: {
            conversationId: "seed-conversation-1",
            userId,
          },
        },
        update: {},
        create: { conversationId: "seed-conversation-1", userId },
      });
    }
    await tx.message.upsert({
      where: { id: "seed-message-1" },
      update: { content: "Namaste! We look forward to welcoming you." },
      create: {
        id: "seed-message-1",
        conversationId: "seed-conversation-1",
        senderId: "seed-host-2",
        type: MessageType.TEXT,
        content: "Namaste! We look forward to welcoming you.",
      },
    });
    await tx.messageRead.upsert({
      where: {
        messageId_userId: {
          messageId: "seed-message-1",
          userId: "seed-traveler-1",
        },
      },
      update: {},
      create: { messageId: "seed-message-1", userId: "seed-traveler-1" },
    });

    await tx.review.upsert({
      where: {
        bookingId_type: {
          bookingId: "seed-booking-1",
          type: ReviewType.TRAVELER_TO_HOST,
        },
      },
      update: {
        overallRating: 5,
        comment: "A warm welcome and thoughtful local guidance.",
      },
      create: {
        id: "seed-review-1",
        bookingId: "seed-booking-1",
        reviewerId: "seed-traveler-1",
        revieweeId: "seed-host-2",
        type: ReviewType.TRAVELER_TO_HOST,
        overallRating: 5,
        comment: "A warm welcome and thoughtful local guidance.",
      },
    });

    await tx.notification.upsert({
      where: { id: "seed-notification-1" },
      update: { isRead: false },
      create: {
        id: "seed-notification-1",
        recipientId: "seed-host-3",
        type: NotificationType.BOOKING_REQUEST,
        title: "New stay request",
        message: "Bikash requested a stay at Heritage courtyard room.",
        relatedEntityId: "seed-booking-2",
        url: "/bookings/seed-booking-2",
      },
    });
    await tx.verification.upsert({
      where: { id: "seed-verification-1" },
      update: { status: VerificationStatus.APPROVED },
      create: {
        id: "seed-verification-1",
        userId: "seed-host-2",
        type: VerificationType.EMAIL,
        status: VerificationStatus.APPROVED,
        reviewedById: "seed-admin",
        reviewedAt: new Date("2026-01-02"),
      },
    });
  });
}

main()
  .then(() => console.log("Seeded Atithi development data."))
  .finally(async () => prisma.$disconnect());
