"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { timeAgo } from "@/lib/format";

type Conversation = {
  listingId: string;
  listingTitle: string;
  listingPhoto: string | null;
  counterpart: { id: string; name: string; profileImageUrl: string | null };
  lastMessage: string;
  lastAt: string;
  unreadCount: number;
};

type Message = {
  id: string;
  senderId: string;
  recipientId: string;
  messageText: string;
  createdAt: string;
};

export default function MessagesPage() {
  const { data: session } = useSession();
  const myId = session?.user?.id;

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [active, setActive] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [reply, setReply] = useState("");
  const [loadingList, setLoadingList] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  const loadConversations = useCallback(async () => {
    const res = await fetch("/api/messages");
    if (res.ok) {
      const data = await res.json();
      setConversations(data.conversations ?? []);
    }
    setLoadingList(false);
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const openThread = useCallback(async (conv: Conversation) => {
    setActive(conv);
    const res = await fetch(
      `/api/messages?listingId=${conv.listingId}&withUserId=${conv.counterpart.id}`
    );
    if (res.ok) {
      const data = await res.json();
      setMessages(data.messages ?? []);
    }
    // Clear unread badge locally after opening.
    setConversations((cs) =>
      cs.map((c) =>
        c.listingId === conv.listingId && c.counterpart.id === conv.counterpart.id
          ? { ...c, unreadCount: 0 }
          : c
      )
    );
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendReply(e: React.FormEvent) {
    e.preventDefault();
    if (!active || !reply.trim()) return;
    const text = reply;
    setReply("");
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        listingId: active.listingId,
        recipientId: active.counterpart.id,
        messageText: text,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setMessages((m) => [...m, data.message]);
      loadConversations();
    }
  }

  return (
    <div className="card grid h-[70vh] grid-cols-1 overflow-hidden sm:grid-cols-[280px_1fr]">
      {/* Conversation list */}
      <div className={`border-r border-slate-200 ${active ? "hidden sm:block" : ""}`}>
        <div className="border-b border-slate-200 p-3">
          <h2 className="font-semibold text-slate-900">Messages</h2>
        </div>
        <div className="h-[calc(70vh-49px)] overflow-y-auto">
          {loadingList ? (
            <p className="p-4 text-sm text-slate-400">Loading…</p>
          ) : conversations.length === 0 ? (
            <p className="p-4 text-sm text-slate-500">
              No conversations yet. Message a lister from a listing page.
            </p>
          ) : (
            conversations.map((conv) => (
              <button
                key={`${conv.listingId}:${conv.counterpart.id}`}
                onClick={() => openThread(conv)}
                className={`flex w-full items-center gap-3 border-b border-slate-100 p-3 text-left hover:bg-slate-50 ${
                  active?.listingId === conv.listingId &&
                  active?.counterpart.id === conv.counterpart.id
                    ? "bg-indigo-50"
                    : ""
                }`}
              >
                <span className="grid h-9 w-9 flex-shrink-0 place-items-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
                  {conv.counterpart.name?.[0]?.toUpperCase() ?? "U"}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-slate-900">
                      {conv.counterpart.name}
                    </span>
                    {conv.unreadCount > 0 && (
                      <span className="grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1 text-xs font-bold text-white">
                        {conv.unreadCount}
                      </span>
                    )}
                  </span>
                  <span className="block truncate text-xs text-slate-500">
                    {conv.listingTitle}
                  </span>
                  <span className="block truncate text-xs text-slate-400">
                    {conv.lastMessage}
                  </span>
                </span>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Thread */}
      <div className={`flex flex-col ${active ? "" : "hidden sm:flex"}`}>
        {active ? (
          <>
            <div className="flex items-center gap-2 border-b border-slate-200 p-3">
              <button onClick={() => setActive(null)} className="text-slate-500 sm:hidden">
                ←
              </button>
              <div className="min-w-0">
                <p className="truncate font-semibold text-slate-900">
                  {active.counterpart.name}
                </p>
                <Link
                  href={`/listings/${active.listingId}`}
                  className="truncate text-xs text-indigo-600 hover:underline"
                >
                  {active.listingTitle}
                </Link>
              </div>
            </div>

            <div className="flex-1 space-y-2 overflow-y-auto bg-slate-50 p-4">
              {messages.map((m) => {
                const mine = m.senderId === myId;
                return (
                  <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${
                        mine
                          ? "rounded-br-sm bg-indigo-600 text-white"
                          : "rounded-bl-sm bg-white text-slate-800 shadow-sm"
                      }`}
                    >
                      <p className="whitespace-pre-wrap break-words">{m.messageText}</p>
                      <p className={`mt-1 text-[10px] ${mine ? "text-indigo-200" : "text-slate-400"}`}>
                        {timeAgo(m.createdAt)}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            <form onSubmit={sendReply} className="flex gap-2 border-t border-slate-200 p-3">
              <input
                className="input flex-1"
                placeholder="Type a message…"
                value={reply}
                onChange={(e) => setReply(e.target.value)}
              />
              <button type="submit" className="btn-primary">
                Send
              </button>
            </form>
          </>
        ) : (
          <div className="grid flex-1 place-items-center text-sm text-slate-400">
            Select a conversation
          </div>
        )}
      </div>
    </div>
  );
}
