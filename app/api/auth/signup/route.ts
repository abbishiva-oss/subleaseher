import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signupSchema } from "@/lib/validations";
import { jsonError, withErrorHandling } from "@/lib/api";

export async function POST(request: Request) {
  return withErrorHandling(async () => {
    const body = await request.json().catch(() => null);
    if (!body) return jsonError("Invalid JSON body");

    const data = signupSchema.parse(body);

    const existing = await prisma.user.findUnique({
      where: { email: data.email },
    });
    if (existing) {
      return jsonError("An account with this email already exists", 409);
    }

    const passwordHash = await bcrypt.hash(data.password, 12);

    const user = await prisma.user.create({
      data: {
        email: data.email,
        passwordHash,
        name: data.name,
        university: data.university,
        pronouns: data.pronouns || null,
        phone: data.phone || null,
      },
      select: { id: true, email: true, name: true, university: true },
    });

    return NextResponse.json({ user }, { status: 201 });
  });
}
