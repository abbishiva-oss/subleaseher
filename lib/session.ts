import { auth } from "@/auth";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  university?: string;
};

/** Returns the current session user, or null if not authenticated. */
export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await auth();
  if (!session?.user?.id) return null;
  return {
    id: session.user.id,
    email: session.user.email ?? "",
    name: session.user.name ?? "",
    university: session.user.university,
  };
}
