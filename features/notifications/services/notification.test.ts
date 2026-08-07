import { describe, expect, it } from "vitest";
import { NotificationType } from "@/generated/prisma/enums";
import { notificationEmail } from "@/lib/mail/templates";
import {
  notificationListSchema,
  notificationPreferenceSchema,
  safeActionUrl,
} from "../schemas/notification";
import {
  categoryEnabled,
  notificationCategory,
  ownsNotification,
  paginationMeta,
} from "./policy";
const preferences = {
  inAppEnabled: true,
  stayRequestNotifications: true,
  messageNotifications: false,
  tripNotifications: true,
  hostNotifications: true,
  reviewNotifications: true,
  systemNotifications: true,
};
describe("notification policy", () => {
  it("enforces ownership", () => {
    expect(ownsNotification("user-a", "user-a")).toBe(true);
    expect(ownsNotification("user-a", "user-b")).toBe(false);
  });
  it("maps notification categories", () => {
    expect(notificationCategory(NotificationType.MESSAGE_RECEIVED)).toBe(
      "message",
    );
    expect(notificationCategory(NotificationType.STAY_REQUEST_APPROVED)).toBe(
      "stay",
    );
    expect(
      notificationCategory(NotificationType.HOST_APPLICATION_APPROVED),
    ).toBe("host");
  });
  it("enforces category preferences", () => {
    expect(categoryEnabled(preferences, "stay")).toBe(true);
    expect(categoryEnabled(preferences, "message")).toBe(false);
    expect(
      categoryEnabled({ ...preferences, inAppEnabled: false }, "stay"),
    ).toBe(false);
  });
  it("validates filters and pagination", () => {
    expect(
      notificationListSchema.parse({
        page: "2",
        pageSize: "20",
        status: "unread",
      }),
    ).toMatchObject({ page: 2, pageSize: 20 });
    expect(notificationListSchema.safeParse({ pageSize: 1000 }).success).toBe(
      false,
    );
    expect(paginationMeta(2, 20, 41)).toEqual({
      page: 2,
      pageSize: 20,
      total: 41,
      totalPages: 3,
    });
  });
  it.each([
    "javascript:alert(1)",
    "https://evil.example",
    "//evil.example",
    "data:text/html,x",
  ])("rejects unsafe action URL %s", (url) =>
    expect(safeActionUrl.safeParse(url).success).toBe(false),
  );
  it("accepts internal action URLs", () =>
    expect(safeActionUrl.parse("/dashboard/trips/trip-id")).toBe(
      "/dashboard/trips/trip-id",
    ));
  it("requires every preference field", () =>
    expect(
      notificationPreferenceSchema.safeParse({ inAppEnabled: true }).success,
    ).toBe(false));
  it("escapes email template HTML", () => {
    const email = notificationEmail(
      "<script>",
      "Approved <now>",
      "Safe & sound",
      "http://localhost/path?a=1&b=2",
    );
    expect(email.html).not.toContain("<script>");
    expect(email.html).toContain("&lt;now&gt;");
  });
});
