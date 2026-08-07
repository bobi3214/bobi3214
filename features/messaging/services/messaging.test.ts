import { describe, expect, it } from "vitest";
import { UserStatus } from "@/generated/prisma/enums";
import {
  createConversationSchema,
  messagePageSchema,
  messageSchema,
} from "../schemas/messaging";
import {
  canDeleteMessage,
  cursorPage,
  directConversationKey,
  isConversationMember,
  isUnreadMessage,
  messagingEligibility,
} from "./policy";
const active = {
  status: UserStatus.ACTIVE,
  deletedAt: null,
  emailVerified: new Date(),
};
describe("messaging security and validation", () => {
  it("accepts trimmed meaningful text", () =>
    expect(
      messageSchema.parse({ type: "TEXT", content: " Namaste " }).content,
    ).toBe("Namaste"));
  it.each(["", "   "])("rejects empty text %j", (content) =>
    expect(messageSchema.safeParse({ type: "TEXT", content }).success).toBe(
      false,
    ),
  );
  it("rejects text over 5000 characters", () =>
    expect(
      messageSchema.safeParse({ type: "TEXT", content: "a".repeat(5001) })
        .success,
    ).toBe(false));
  it("requires a safe image key", () => {
    expect(
      messageSchema.safeParse({
        type: "IMAGE",
        imageKey: "messages/123e4567-e89b-12d3-a456-426614174000.jpg",
      }).success,
    ).toBe(true);
    expect(
      messageSchema.safeParse({ type: "IMAGE", imageKey: "../../evil.svg" })
        .success,
    ).toBe(false);
  });
  it("rejects multiple contexts", () =>
    expect(
      createConversationSchema.safeParse({
        recipientId: "ckx1234567890123456789012",
        listingId: "ckx1234567890123456789013",
        tripId: "ckx1234567890123456789014",
      }).success,
    ).toBe(false));
  it("prevents duplicate context conversations", () =>
    expect(directConversationKey("b", "a", "listing:1")).toBe(
      directConversationKey("a", "b", "listing:1"),
    ));
  it("authorizes only room members", () => {
    expect(isConversationMember(["traveler", "host"], "host")).toBe(true);
    expect(isConversationMember(["traveler", "host"], "stranger")).toBe(false);
  });
  it("rejects suspended and deleted users", () => {
    expect(
      messagingEligibility({ ...active, status: UserStatus.SUSPENDED }).allowed,
    ).toBe(false);
    expect(
      messagingEligibility({ ...active, deletedAt: new Date() }).allowed,
    ).toBe(false);
  });
  it("allows active verified users", () =>
    expect(messagingEligibility(active)).toEqual({ allowed: true }));
  it("permits deletion only by sender", () => {
    expect(canDeleteMessage("sender", "sender")).toBe(true);
    expect(canDeleteMessage("sender", "recipient")).toBe(false);
  });
  it("computes unread state", () => {
    expect(isUnreadMessage("host", "traveler", [], null)).toBe(true);
    expect(isUnreadMessage("host", "traveler", ["traveler"], null)).toBe(false);
  });
  it("returns a stable cursor page", () =>
    expect(cursorPage([{ id: "3" }, { id: "2" }, { id: "1" }], 2)).toEqual({
      page: [{ id: "3" }, { id: "2" }],
      nextCursor: "2",
    }));
  it("bounds pagination", () => {
    expect(messagePageSchema.parse({ limit: "30" }).limit).toBe(30);
    expect(messagePageSchema.safeParse({ limit: 51 }).success).toBe(false);
  });
});
