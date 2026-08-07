"use client";
import Link from "next/link";
import {
  Bell,
  CalendarDays,
  Home,
  MessageCircle,
  ShieldCheck,
  Star,
} from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
export type NotificationItemData = {
  id: string;
  type: string;
  title: string;
  message: string;
  url: string | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
};
const icon = (type: string) =>
  type.includes("MESSAGE")
    ? MessageCircle
    : type.includes("HOST")
      ? Home
      : type.includes("TRIP") ||
          type.includes("STAY") ||
          type.includes("BOOKING")
        ? CalendarDays
        : type.includes("REVIEW")
          ? Star
          : type.includes("VERIFICATION")
            ? ShieldCheck
            : Bell;
function relativeTime(value: string) {
  const seconds = Math.max(
    1,
    Math.floor((Date.now() - new Date(value).getTime()) / 1000),
  );
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return days < 30 ? `${days}d ago` : new Date(value).toLocaleDateString();
}
export function NotificationItem({
  notification,
  compact = false,
}: {
  notification: NotificationItemData;
  compact?: boolean;
}) {
  const client = useQueryClient();
  const Icon = icon(notification.type);
  const read = useMutation({
    mutationFn: () =>
      fetch(`/api/notifications/${notification.id}/read`, { method: "PATCH" }),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["notifications"] });
      void client.invalidateQueries({ queryKey: ["notification-count"] });
    },
  });
  const content = (
    <div
      className={`grid grid-cols-[auto_1fr] gap-3 ${compact ? "p-3" : "p-5"}`}
    >
      <span className="bg-secondary grid size-10 place-items-center rounded-full">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <div className="flex items-start gap-2">
          <strong className="flex-1">{notification.title}</strong>
          {!notification.isRead && (
            <span className="text-primary text-xs font-semibold">
              <span className="sr-only">Unread notification</span>New
            </span>
          )}
        </div>
        <p className="text-muted-foreground mt-1 text-sm">
          {notification.message}
        </p>
        <time
          dateTime={notification.createdAt}
          className="text-muted-foreground mt-2 block text-xs"
        >
          {relativeTime(notification.createdAt)}
        </time>
      </div>
    </div>
  );
  return notification.url ? (
    <Link
      href={notification.url}
      onClick={() => {
        if (!notification.isRead) read.mutate();
      }}
      className={`border-border block rounded-2xl border ${notification.isRead ? "bg-card" : "bg-primary/5 ring-primary/20 ring-1"}`}
    >
      {content}
    </Link>
  ) : (
    <button
      type="button"
      onClick={() => read.mutate()}
      className={`border-border w-full rounded-2xl border text-left ${notification.isRead ? "bg-card" : "bg-primary/5 ring-primary/20 ring-1"}`}
    >
      {content}
    </button>
  );
}
export function NotificationEmptyState() {
  return (
    <div className="text-muted-foreground rounded-3xl border p-12 text-center">
      <Bell className="mx-auto mb-3 size-8" />
      <h2 className="text-foreground font-display text-2xl font-semibold">
        All quiet for now
      </h2>
      <p className="mt-2">
        Updates about stays, messages, trips, and hosting will appear here.
      </p>
    </div>
  );
}
export function NotificationSkeleton() {
  return <div className="bg-muted h-28 animate-pulse rounded-2xl" />;
}
