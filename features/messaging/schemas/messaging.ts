import { z } from "zod";

export const createConversationSchema = z
  .object({
    recipientId: z.string().cuid(),
    listingId: z.string().cuid().optional(),
    stayRequestId: z.string().cuid().optional(),
    tripId: z.string().cuid().optional(),
  })
  .refine(
    (value) =>
      [value.listingId, value.stayRequestId, value.tripId].filter(Boolean)
        .length <= 1,
    "Choose only one conversation context",
  );

export const messageSchema = z
  .object({
    type: z.enum(["TEXT", "IMAGE"]).default("TEXT"),
    content: z.string().trim().min(1).max(5000).optional(),
    imageKey: z
      .string()
      .regex(/^messages\/[a-f0-9-]+\.(jpg|png|webp)$/)
      .optional(),
  })
  .superRefine((value, context) => {
    if (value.type === "TEXT" && !value.content)
      context.addIssue({
        code: "custom",
        path: ["content"],
        message: "Message text is required",
      });
    if (value.type === "IMAGE" && !value.imageKey)
      context.addIssue({
        code: "custom",
        path: ["imageKey"],
        message: "An uploaded image is required",
      });
  });

export const messagePageSchema = z.object({
  cursor: z.string().cuid().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(30),
});

export const conversationQuerySchema = z.object({
  q: z.string().trim().max(100).default(""),
});

export const editMessageSchema = z.object({
  content: z.string().trim().min(1).max(5000),
});
export const typingSchema = z.object({ typing: z.boolean() });

export type CreateConversationInput = z.infer<typeof createConversationSchema>;
export type CreateMessageInput = z.infer<typeof messageSchema>;
