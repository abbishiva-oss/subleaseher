import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { profileUpdateSchema } from "@/lib/validations";
import { jsonError, withErrorHandling } from "@/lib/api";

const publicUserSelect = {
  id: true,
  email: true,
  name: true,
  pronouns: true,
  phone: true,
  university: true,
  bio: true,
  profileImageUrl: true,
  emailOnMessage: true,
  createdAt: true,
} as const;

export async function GET() {
  return withErrorHandling(async () => {
    const sessionUser = await getSessionUser();
    if (!sessionUser) return jsonError("Not authenticated", 401);

    const user = await prisma.user.findUnique({
      where: { id: sessionUser.id },
      select: publicUserSelect,
    });
    if (!user) return jsonError("User not found", 404);

    return NextResponse.json({ user });
  });
}

export async function PATCH(request: Request) {
  return withErrorHandling(async () => {
    const sessionUser = await getSessionUser();
    if (!sessionUser) return jsonError("Not authenticated", 401);

    const body = await request.json().catch(() => null);
    if (!body) return jsonError("Invalid JSON body");

    const data = profileUpdateSchema.parse(body);

    const user = await prisma.user.update({
      where: { id: sessionUser.id },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.university !== undefined
          ? { university: data.university }
          : {}),
        ...(data.pronouns !== undefined ? { pronouns: data.pronouns } : {}),
        ...(data.phone !== undefined ? { phone: data.phone } : {}),
        ...(data.bio !== undefined ? { bio: data.bio } : {}),
        ...(data.profileImageUrl !== undefined
          ? { profileImageUrl: data.profileImageUrl }
          : {}),
        ...(data.emailOnMessage !== undefined
          ? { emailOnMessage: data.emailOnMessage }
          : {}),
      },
      select: publicUserSelect,
    });

    return NextResponse.json({ user });
  });
}
