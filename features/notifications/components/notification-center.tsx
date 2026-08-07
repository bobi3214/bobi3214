"use client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  NotificationEmptyState,
  NotificationItem,
  NotificationSkeleton,
  type NotificationItemData,
} from "./notification-item";
const filters = [
  "all",
  "unread",
  "stay",
  "message",
  "host",
  "trip",
  "review",
  "system",
] as const;
export function NotificationFilters({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div
      className="flex gap-2 overflow-x-auto pb-2"
      aria-label="Notification filters"
    >
      {filters.map((filter) => (
        <button
          key={filter}
          onClick={() => onChange(filter)}
          className={`rounded-full border px-4 py-2 text-sm capitalize ${value === filter ? "bg-primary text-primary-foreground" : "bg-card"}`}
        >
          {filter}
        </button>
      ))}
    </div>
  );
}
export function NotificationList() {
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ["notifications", filter, page],
    queryFn: async () => {
      const params =
        filter === "unread"
          ? "status=unread"
          : filter === "all"
            ? ""
            : `category=${filter}`;
      const response = await fetch(
        `/api/notifications?${params}&page=${page}&pageSize=20`,
      );
      if (!response.ok) throw new Error("Could not load notifications");
      return response.json() as Promise<{
        data: NotificationItemData[];
        meta: { totalPages: number };
      }>;
    },
  });
  async function readAll() {
    await fetch("/api/notifications/read-all", { method: "PATCH" });
    void client.invalidateQueries({ queryKey: ["notifications"] });
    void client.invalidateQueries({ queryKey: ["notification-count"] });
  }
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <NotificationFilters
          value={filter}
          onChange={(next) => {
            setFilter(next);
            setPage(1);
          }}
        />
        <Button variant="outline" onClick={() => void readAll()}>
          Mark all as read
        </Button>
      </div>
      {query.isLoading ? (
        <>
          <NotificationSkeleton />
          <NotificationSkeleton />
        </>
      ) : query.data?.data.length ? (
        <div className="grid gap-3">
          {query.data.data.map((item) => (
            <NotificationItem key={item.id} notification={item} />
          ))}
        </div>
      ) : (
        <NotificationEmptyState />
      )}
      <div className="flex justify-center gap-3">
        <Button
          variant="outline"
          disabled={page <= 1}
          onClick={() => setPage((value) => value - 1)}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          disabled={page >= (query.data?.meta.totalPages ?? 1)}
          onClick={() => setPage((value) => value + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
