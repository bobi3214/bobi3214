"use client";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { getSocket } from "@/lib/socket/client";
import { SOCKET_EVENTS } from "@/lib/socket/events";

type Conversation = {
  id: string;
  updatedAt: string;
  participants: {
    user: {
      id: string;
      name: string | null;
      username: string | null;
      role: string;
      lastSeenAt: string | null;
    };
  }[];
  messages: {
    type: string;
    content: string | null;
    createdAt: string;
    deletedAt: string | null;
  }[];
  listing: { title: string } | null;
  _count: { messages: number };
};
async function load(q: string) {
  const response = await fetch(`/api/conversations?q=${encodeURIComponent(q)}`);
  if (!response.ok) throw new Error("Could not load conversations");
  return (await response.json()).data as Conversation[];
}
export function ConversationSearch({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="border-input bg-background flex items-center gap-2 rounded-xl border px-3">
      <Search className="text-muted-foreground size-4" />
      <span className="sr-only">Search conversations</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full bg-transparent py-2.5 outline-none"
        placeholder="Search conversations"
      />
    </label>
  );
}
export function UnreadBadge({ count }: { count: number }) {
  return count ? (
    <span className="bg-primary text-primary-foreground grid min-w-6 place-items-center rounded-full px-1.5 text-xs">
      {count}
    </span>
  ) : null;
}
export function OnlineStatus({ lastSeenAt }: { lastSeenAt: string | null }) {
  return (
    <span className="text-muted-foreground text-xs">
      {lastSeenAt
        ? `Last seen ${new Date(lastSeenAt).toLocaleString()}`
        : "Offline"}
    </span>
  );
}
export function ConversationEmptyState() {
  return (
    <div className="text-muted-foreground rounded-2xl border p-8 text-center">
      No conversations yet. Open a host listing to start one.
    </div>
  );
}
export function MessageSkeleton() {
  return <div className="bg-muted h-20 animate-pulse rounded-2xl" />;
}
export function ConversationList() {
  const [q, setQ] = useState("");
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ["conversations", q],
    queryFn: () => load(q),
    staleTime: 10_000,
  });
  useEffect(() => {
    const socket = getSocket();
    const refresh = () =>
      void client.invalidateQueries({ queryKey: ["conversations"] });
    socket.on(SOCKET_EVENTS.MESSAGE_NEW, refresh);
    socket.connect();
    return () => {
      socket.off(SOCKET_EVENTS.MESSAGE_NEW, refresh);
    };
  }, [client]);
  return (
    <div className="grid gap-4">
      <ConversationSearch value={q} onChange={setQ} />
      {query.isLoading ? (
        <>
          <MessageSkeleton />
          <MessageSkeleton />
        </>
      ) : query.data?.length ? (
        <div className="grid gap-2">
          {query.data.map((conversation) => {
            const other = conversation.participants[0]?.user;
            const last = conversation.messages[0];
            return (
              <Link
                key={conversation.id}
                href={`/messages/${conversation.id}`}
                className="hover:bg-muted border-border grid grid-cols-[auto_1fr_auto] gap-3 rounded-2xl border p-4"
              >
                <span className="bg-secondary grid size-11 place-items-center rounded-full font-bold">
                  {other?.name?.[0] ?? "A"}
                </span>
                <span className="min-w-0">
                  <strong className="block truncate">
                    {other?.name ?? other?.username ?? "Atithi member"}{" "}
                    <small className="text-muted-foreground">
                      · {other?.role}
                    </small>
                  </strong>
                  <span className="text-muted-foreground block truncate text-sm">
                    {conversation.listing?.title
                      ? `${conversation.listing.title} · `
                      : ""}
                    {last?.deletedAt
                      ? "Message deleted"
                      : last?.type === "IMAGE"
                        ? "Shared an image"
                        : (last?.content ?? "Start the conversation")}
                  </span>
                </span>
                <span className="grid justify-items-end gap-1 text-xs">
                  <time>
                    {new Date(conversation.updatedAt).toLocaleDateString()}
                  </time>
                  <UnreadBadge count={conversation._count.messages} />
                </span>
              </Link>
            );
          })}
        </div>
      ) : (
        <ConversationEmptyState />
      )}
    </div>
  );
}
