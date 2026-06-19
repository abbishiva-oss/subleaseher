import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { messageSchema } from "@/lib/validations";
import { jsonError, withErrorHandling } from "@/lib/api";
import { sendNewMessageEmail } from "@/lib/email";

const counterpartSelect = {
  id: true,
  name: true,
  profileImageUrl: true,
  university: true,
} as const;

// GET /api/messages
//   - no query params: returns conversation summaries for the current user.
//   - ?listingId=&withUserId=: returns the full thread and marks it read.
export async function GET(request: NextRequest) {
  return withErrorHandling(async () => {
    const user = await getSessionUser();
    if (!user) return jsonError("Not authenticated", 401);

    const listingId = request.nextUrl.searchParams.get("listingId");
    const withUserId = request.nextUrl.searchParams.get("withUserId");

    if (listingId && withUserId) {
      const messages = await prisma.message.findMany({
        where: {
          listingId,
          OR: [
            { senderId: user.id, recipientId: withUserId },
            { senderId: withUserId, recipientId: user.id },
          ],
        },
        orderBy: { createdAt: "asc" },
        include: { sender: { select: counterpartSelect } },
      });

      // Mark messages addressed to the current user in this thread as read.
      await prisma.message.updateMany({
        where: {
          listingId,
          senderId: withUserId,
          recipientId: user.id,
          isRead: false,
        },
        data: { isRead: true },
      });

      return NextResponse.json({ messages });
    }

    // Conversation summaries: group all messages involving the user by
    // (listing, counterpart) and surface the latest message + unread count.
    const all = await prisma.message.findMany({
      where: {
        OR: [{ senderId: user.id }, { recipientId: user.id }],
      },
      orderBy: { createdAt: "desc" },
      include: {
        sender: { select: counterpartSelect },
        recipient: { select: counterpartSelect },
        listing: { select: { id: true, title: true, photos: true } },
      },
    });

    type Conversation = {
      listingId: string;
      listingTitle: string;
      listingPhoto: string | null;
      counterpart: (typeof all)[number]["sender"];
      lastMessage: string;
      lastAt: Date;
      unreadCount: number;
    };

    const map = new Map<string, Conversation>();
    for (const m of all) {
      const counterpart = m.senderId === user.id ? m.recipient : m.sender;
      const key = `${m.listingId}:${counterpart.id}`;
      const existing = map.get(key);
      const isUnreadForMe = m.recipientId === user.id && !m.isRead;
      if (!existing) {
        map.set(key, {
          listingId: m.listingId,
          listingTitle: m.listing.title,
          listingPhoto: m.listing.photos[0] ?? null,
          counterpart,
          lastMessage: m.messageText,
          lastAt: m.createdAt,
          unreadCount: isUnreadForMe ? 1 : 0,
        });
      } else if (isUnreadForMe) {
        existing.unreadCount += 1;
      }
    }

    return NextResponse.json({ conversations: Array.from(map.values()) });
  });
}

// POST /api/messages — send a message about a listing.
export async function POST(request: Request) {
  return withErrorHandling(async () => {
    const user = await getSessionUser();
    if (!user) return jsonError("You must be signed in to send messages", 401);

    const body = await request.json().catch(() => null);
    if (!body) return jsonError("Invalid JSON body");
    const data = messageSchema.parse(body);

    if (data.recipientId === user.id) {
      return jsonError("You cannot message yourself", 422);
    }

    const [recipient, listing] = await Promise.all([
      prisma.user.findUnique({ where: { id: data.recipientId } }),
      prisma.listing.findUnique({ where: { id: data.listingId } }),
    ]);
    if (!recipient) return jsonError("Recipient not found", 404);
    if (!listing) return jsonError("Listing not found", 404);

    const message = await prisma.message.create({
      data: {
        senderId: user.id,
        recipientId: data.recipientId,
        listingId: data.listingId,
        messageText: data.messageText,
      },
      include: { sender: { select: counterpartSelect } },
    });

    // Notify the recipient by email if they have it enabled. Never let an email
    // failure break sending the message.
    if (recipient.emailOnMessage && recipient.email) {
      await sendNewMessageEmail({
        to: recipient.email,
        recipientId: recipient.id,
        senderName: user.name || "A SubleaseHub user",
        listingTitle: listing.title,
        preview: data.messageText,
      }).catch(() => {});
    }

    return NextResponse.json({ message }, { status: 201 });
  });
}
