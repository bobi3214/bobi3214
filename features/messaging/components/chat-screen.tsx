"use client";
import Image from "next/image";
import Link from "next/link";
import {
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { ArrowLeft, ImagePlus, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { getSocket } from "@/lib/socket/client";
import { SOCKET_EVENTS } from "@/lib/socket/events";
import { MessageSkeleton } from "./conversation-list";

type Message = {
  id: string;
  conversationId: string;
  senderId: string | null;
  type: "TEXT" | "IMAGE" | "SYSTEM";
  content: string | null;
  mediaUrl: string | null;
  createdAt: string;
  editedAt: string | null;
  deletedAt: string | null;
  reads: { userId: string; readAt: string }[];
};
type MessageCache = {
  pages: { data: Message[]; meta: { nextCursor: string | null } }[];
  pageParams: unknown[];
};
type Conversation = {
  id: string;
  participants: {
    user: {
      id: string;
      name: string | null;
      username: string | null;
      role: string;
      lastSeenAt: string | null;
    };
  }[];
  listing: { slug: string; title: string } | null;
  stayRequest: {
    id: string;
    status: string;
    arrivalDate: string;
    departureDate: string;
  } | null;
};
async function json(url: string, options?: RequestInit) {
  const response = await fetch(url, options);
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error?.message ?? "Request failed");
  return payload;
}
export function ReadReceipt({
  message,
  own,
}: {
  message: Message;
  own: boolean;
}) {
  return own ? (
    <span className="text-muted-foreground text-[11px]">
      {message.reads.length ? "Read" : "Sent"}
      {message.editedAt ? " · edited" : ""}
    </span>
  ) : null;
}
export function ImageMessage({ src }: { src: string }) {
  return (
    <Image
      src={src}
      width={480}
      height={360}
      alt="Shared conversation image"
      className="max-h-80 w-auto max-w-full rounded-xl object-cover"
    />
  );
}
export function MessageBubble({
  message,
  userId,
}: {
  message: Message;
  userId: string;
}) {
  const own = message.senderId === userId;
  return (
    <div
      className={`flex ${own ? "justify-end" : message.type === "SYSTEM" ? "justify-center" : "justify-start"}`}
    >
      <div
        className={`${message.type === "SYSTEM" ? "bg-muted text-muted-foreground" : own ? "bg-primary text-primary-foreground" : "bg-card border-border border"} max-w-[85%] rounded-2xl px-4 py-2.5`}
      >
        <div className="break-words whitespace-pre-wrap">
          {message.deletedAt ? (
            <em>Message deleted</em>
          ) : message.type === "IMAGE" && message.mediaUrl ? (
            <ImageMessage src={message.mediaUrl} />
          ) : (
            message.content
          )}
        </div>
        <div className="mt-1 flex justify-end gap-2 text-[11px] opacity-75">
          <time>
            {new Date(message.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </time>
          <ReadReceipt message={message} own={own} />
        </div>
      </div>
    </div>
  );
}
export function TypingIndicator({ visible }: { visible: boolean }) {
  return visible ? (
    <p className="text-muted-foreground animate-pulse text-sm">Typing…</p>
  ) : (
    <div className="h-5" />
  );
}
export function StayContextCard({
  conversation,
}: {
  conversation: Conversation;
}) {
  if (!conversation.listing && !conversation.stayRequest) return null;
  return (
    <div className="bg-muted flex flex-wrap items-center justify-between gap-2 rounded-xl px-4 py-2 text-sm">
      <span>
        {conversation.listing?.title}
        {conversation.stayRequest
          ? ` · ${conversation.stayRequest.status.replaceAll("_", " ")}`
          : ""}
      </span>
      {conversation.listing && (
        <Link
          className="text-primary font-semibold"
          href={`/listings/${conversation.listing.slug}`}
        >
          View stay
        </Link>
      )}
    </div>
  );
}

export function ChatScreen({
  conversationId,
  userId,
}: {
  conversationId: string;
  userId: string;
}) {
  const client = useQueryClient();
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const [connection, setConnection] = useState("Connecting");
  const [online, setOnline] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const typingTimer = useRef<ReturnType<typeof setTimeout>>(null);
  const conversation = useQuery({
    queryKey: ["conversation", conversationId],
    queryFn: async () =>
      (await json(`/api/conversations/${conversationId}`)).data as Conversation,
  });
  const messages = useInfiniteQuery({
    queryKey: ["messages", conversationId],
    queryFn: async ({ pageParam }) =>
      json(
        `/api/conversations/${conversationId}/messages?limit=30${pageParam ? `&cursor=${pageParam}` : ""}`,
      ),
    initialPageParam: null as string | null,
    getNextPageParam: (page) => page.meta.nextCursor,
  });
  useEffect(() => {
    const socket = getSocket();
    const joined = () => {
      setConnection("Connected");
      socket.emit(SOCKET_EVENTS.CONVERSATION_JOIN, conversationId);
    };
    const offline = () => setConnection("Reconnecting");
    const incoming = (message: Message) => {
      if (message.conversationId !== conversationId) return;
      client.setQueryData<MessageCache>(["messages", conversationId], (old) => {
        if (
          !old ||
          old.pages.some((page) =>
            page.data.some(({ id }) => id === message.id),
          )
        )
          return old;
        const pages = [...old.pages];
        pages[0] = { ...pages[0], data: [...pages[0].data, message] };
        return { ...old, pages };
      });
      void fetch(`/api/conversations/${conversationId}/read`, {
        method: "PATCH",
      });
    };
    const receipt = (payload: {
      conversationId: string;
      userId: string;
      messageIds: string[];
      readAt: string;
    }) => {
      if (payload.conversationId !== conversationId) return;
      client.setQueryData<MessageCache>(["messages", conversationId], (old) =>
        old
          ? {
              ...old,
              pages: old.pages.map((page) => ({
                ...page,
                data: page.data.map((message) =>
                  payload.messageIds.includes(message.id) &&
                  !message.reads.some((read) => read.userId === payload.userId)
                    ? {
                        ...message,
                        reads: [
                          ...message.reads,
                          { userId: payload.userId, readAt: payload.readAt },
                        ],
                      }
                    : message,
                ),
              })),
            }
          : old,
      );
    };
    const presence = (payload: { userId: string; online: boolean }) => {
      const otherId = conversation.data?.participants.find(
        ({ user }) => user.id !== userId,
      )?.user.id;
      if (payload.userId === otherId) setOnline(payload.online);
    };
    const started = (payload: { conversationId: string; userId: string }) => {
      if (
        payload.conversationId === conversationId &&
        payload.userId !== userId
      )
        setTyping(true);
    };
    const stopped = (payload: { conversationId: string; userId: string }) => {
      if (
        payload.conversationId === conversationId &&
        payload.userId !== userId
      )
        setTyping(false);
    };
    socket.on("connect", joined);
    socket.on("disconnect", offline);
    socket.on(SOCKET_EVENTS.MESSAGE_NEW, incoming);
    socket.on(SOCKET_EVENTS.MESSAGE_READ, receipt);
    socket.on(SOCKET_EVENTS.PRESENCE_UPDATE, presence);
    socket.on(SOCKET_EVENTS.TYPING_START, started);
    socket.on(SOCKET_EVENTS.TYPING_STOP, stopped);
    socket.connect();
    if (socket.connected) joined();
    void fetch(`/api/conversations/${conversationId}/read`, {
      method: "PATCH",
    });
    return () => {
      socket.emit(SOCKET_EVENTS.CONVERSATION_LEAVE, conversationId);
      socket.off("connect", joined);
      socket.off("disconnect", offline);
      socket.off(SOCKET_EVENTS.MESSAGE_NEW, incoming);
      socket.off(SOCKET_EVENTS.MESSAGE_READ, receipt);
      socket.off(SOCKET_EVENTS.PRESENCE_UPDATE, presence);
      socket.off(SOCKET_EVENTS.TYPING_START, started);
      socket.off(SOCKET_EVENTS.TYPING_STOP, stopped);
    };
  }, [client, conversation.data?.participants, conversationId, userId]);
  const all =
    messages.data?.pages
      .slice()
      .reverse()
      .flatMap((page) => page.data as Message[]) ?? [];
  useEffect(
    () => end.current?.scrollIntoView({ behavior: "smooth" }),
    [all.length],
  );
  async function send() {
    const content = text.trim();
    if (!content) return;
    setText("");
    getSocket().emit(SOCKET_EVENTS.TYPING_STOP, {
      conversationId,
      typing: false,
    });
    try {
      await json(`/api/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ type: "TEXT", content }),
      });
    } catch {
      setText(content);
    }
  }
  function change(value: string) {
    setText(value);
    getSocket().emit(SOCKET_EVENTS.TYPING_START, {
      conversationId,
      typing: true,
    });
    if (typingTimer.current) clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(
      () =>
        getSocket().emit(SOCKET_EVENTS.TYPING_STOP, {
          conversationId,
          typing: false,
        }),
      1200,
    );
  }
  async function upload(file: File) {
    const body = new FormData();
    body.set("file", file);
    await json(`/api/conversations/${conversationId}/images`, {
      method: "POST",
      body,
    });
  }
  const other = conversation.data?.participants.find(
    ({ user }) => user.id !== userId,
  )?.user;
  return (
    <div className="mx-auto flex h-[calc(100dvh-8rem)] max-w-5xl flex-col px-3 py-3 sm:px-5">
      <header className="border-border bg-background sticky top-0 z-10 flex items-center gap-3 border-b py-3">
        <Link href="/messages" aria-label="Back to conversations">
          <ArrowLeft />
        </Link>
        <span className="bg-secondary grid size-10 place-items-center rounded-full font-bold">
          {other?.name?.[0] ?? "A"}
        </span>
        <div className="flex-1">
          <h1 className="font-bold">
            {other?.name ?? other?.username ?? "Atithi member"}
          </h1>
          <p className="text-muted-foreground text-xs">
            {other?.role} ·{" "}
            {online
              ? "Online"
              : other?.lastSeenAt
                ? `Last seen ${new Date(other.lastSeenAt).toLocaleString()}`
                : connection}
          </p>
        </div>
      </header>
      {conversation.data && (
        <StayContextCard conversation={conversation.data} />
      )}
      <div className="flex-1 overflow-y-auto py-4">
        <div className="grid gap-3">
          {messages.hasNextPage && (
            <Button variant="ghost" onClick={() => messages.fetchNextPage()}>
              Load older messages
            </Button>
          )}
          {messages.isLoading ? (
            <MessageSkeleton />
          ) : all.length ? (
            all.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
                userId={userId}
              />
            ))
          ) : (
            <ChatEmptyState />
          )}
          <div ref={end} />
        </div>
      </div>
      <TypingIndicator visible={typing} />
      <div className="border-border bg-background sticky bottom-0 flex items-end gap-2 border-t py-3">
        <label className="hover:bg-muted grid size-11 shrink-0 cursor-pointer place-items-center rounded-full">
          <ImagePlus />
          <span className="sr-only">Share image</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void upload(file);
            }}
          />
        </label>
        <textarea
          value={text}
          onChange={(event) => change(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              void send();
            }
          }}
          rows={1}
          maxLength={5000}
          placeholder="Write a message"
          className="border-input bg-background max-h-32 min-h-11 flex-1 resize-none rounded-2xl border px-4 py-3"
        />
        <Button
          size="icon"
          aria-label="Send message"
          onClick={() => void send()}
        >
          <Send className="size-4" />
        </Button>
      </div>
    </div>
  );
}
export function ChatEmptyState() {
  return (
    <div className="text-muted-foreground py-12 text-center">
      Say Namaste to begin the conversation.
    </div>
  );
}
