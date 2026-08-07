"use client";
import Link from "next/link";
import { Bell } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { getSocket } from "@/lib/socket/client";
import { SOCKET_EVENTS } from "@/lib/socket/events";
import {
  NotificationItem,
  type NotificationItemData,
} from "./notification-item";
async function getCount() {
  const response = await fetch("/api/notifications/unread-count");
  return response.ok ? ((await response.json()).data.count as number) : 0;
}
async function getLatest() {
  const response = await fetch("/api/notifications?page=1&pageSize=5");
  return response.ok
    ? ((await response.json()).data as NotificationItemData[])
    : [];
}
export function NotificationBadge({ count }: { count: number }) {
  return count > 0 ? (
    <span className="bg-destructive text-destructive-foreground absolute -top-1 -right-1 min-w-5 rounded-full px-1 text-center text-[11px] font-bold">
      {count > 99 ? "99+" : count}
    </span>
  ) : null;
}
export function NotificationBell() {
  const client = useQueryClient();
  const count = useQuery({
    queryKey: ["notification-count"],
    queryFn: getCount,
    staleTime: 15_000,
  });
  const latest = useQuery({
    queryKey: ["notifications", "preview"],
    queryFn: getLatest,
    staleTime: 15_000,
  });
  useEffect(() => {
    const socket = getSocket();
    const refresh = () => {
      void client.invalidateQueries({ queryKey: ["notifications"] });
      void client.invalidateQueries({ queryKey: ["notification-count"] });
    };
    const setCount = (payload: { count: number }) =>
      client.setQueryData(["notification-count"], payload.count);
    socket.on(SOCKET_EVENTS.NOTIFICATION_NEW, refresh);
    socket.on(SOCKET_EVENTS.NOTIFICATION_READ, refresh);
    socket.on(SOCKET_EVENTS.NOTIFICATION_READ_ALL, refresh);
    socket.on(SOCKET_EVENTS.NOTIFICATION_COUNT, setCount);
    socket.connect();
    return () => {
      socket.off(SOCKET_EVENTS.NOTIFICATION_NEW, refresh);
      socket.off(SOCKET_EVENTS.NOTIFICATION_READ, refresh);
      socket.off(SOCKET_EVENTS.NOTIFICATION_READ_ALL, refresh);
      socket.off(SOCKET_EVENTS.NOTIFICATION_COUNT, setCount);
    };
  }, [client]);
  async function readAll() {
    await fetch("/api/notifications/read-all", { method: "PATCH" });
    void client.invalidateQueries({ queryKey: ["notifications"] });
    client.setQueryData(["notification-count"], 0);
  }
  return (
    <details className="group relative">
      <summary
        aria-label={`Notifications, ${count.data ?? 0} unread`}
        className="hover:bg-muted relative grid size-10 cursor-pointer list-none place-items-center rounded-full"
      >
        <Bell className="size-5" />
        <NotificationBadge count={count.data ?? 0} />
      </summary>
      <div className="border-border bg-background absolute right-0 mt-2 w-[min(92vw,24rem)] rounded-2xl border p-3 shadow-2xl">
        <div className="mb-3 flex items-center justify-between px-1">
          <strong>Notifications</strong>
          <button
            onClick={() => void readAll()}
            className="text-primary text-xs font-semibold"
          >
            Mark all read
          </button>
        </div>
        <div className="grid max-h-96 gap-2 overflow-y-auto">
          {latest.data?.length ? (
            latest.data.map((item) => (
              <NotificationItem key={item.id} notification={item} compact />
            ))
          ) : (
            <p className="text-muted-foreground p-5 text-center text-sm">
              No notifications
            </p>
          )}
        </div>
        <Link
          href="/notifications"
          className="text-primary mt-3 block text-center text-sm font-semibold"
        >
          View all notifications
        </Link>
      </div>
    </details>
  );
}
