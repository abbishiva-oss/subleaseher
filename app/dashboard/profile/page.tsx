import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import ProfileForm from "@/components/ProfileForm";

export default async function ProfilePage() {
  const sessionUser = await getSessionUser();
  if (!sessionUser) return null;

  const user = await prisma.user.findUnique({
    where: { id: sessionUser.id },
    select: {
      name: true,
      email: true,
      pronouns: true,
      phone: true,
      university: true,
      bio: true,
      profileImageUrl: true,
    },
  });
  if (!user) return null;

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-slate-900">Your profile</h2>
      <ProfileForm
        initial={{
          name: user.name,
          email: user.email,
          pronouns: user.pronouns ?? "",
          phone: user.phone ?? "",
          university: user.university,
          bio: user.bio ?? "",
          profileImageUrl: user.profileImageUrl ?? "",
        }}
      />
    </div>
  );
}
