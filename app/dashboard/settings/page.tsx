import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { isEmailConfigured } from "@/lib/email";
import SettingsForm from "@/components/SettingsForm";

export default async function SettingsPage() {
  const sessionUser = await getSessionUser();
  if (!sessionUser) return null;

  const user = await prisma.user.findUnique({
    where: { id: sessionUser.id },
    select: { emailOnMessage: true },
  });

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Settings</h2>
        <p className="text-sm text-slate-500">Manage your notification preferences.</p>
      </div>
      <SettingsForm
        initialEmailOnMessage={user?.emailOnMessage ?? true}
        emailConfigured={isEmailConfigured()}
      />
    </div>
  );
}
