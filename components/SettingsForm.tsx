"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SettingsForm({
  initialEmailOnMessage,
  emailConfigured,
}: {
  initialEmailOnMessage: boolean;
  emailConfigured: boolean;
}) {
  const router = useRouter();
  const [emailOnMessage, setEmailOnMessage] = useState(initialEmailOnMessage);
  const [saving, setSaving] = useState(false);

  async function update(next: boolean) {
    setEmailOnMessage(next); // optimistic
    setSaving(true);
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ emailOnMessage: next }),
    });
    setSaving(false);
    if (!res.ok) {
      setEmailOnMessage(!next); // revert
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="card divide-y divide-slate-100">
        <ToggleRow
          title="New message emails"
          description="Get an email when someone messages you about one of your listings."
          checked={emailOnMessage}
          disabled={saving}
          onChange={update}
        />
      </div>
      {!emailConfigured && (
        <p className="text-xs text-slate-400">
          Email delivery isn&apos;t configured on this environment yet — set{" "}
          <code className="rounded bg-slate-100 px-1 py-0.5">RESEND_API_KEY</code> to enable sending.
          Your preference is still saved.
        </p>
      )}
    </div>
  );
}

function ToggleRow({
  title,
  description,
  checked,
  disabled,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 p-4">
      <div>
        <p className="font-medium text-slate-900">{title}</p>
        <p className="text-sm text-slate-500">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300 focus-visible:ring-offset-2 disabled:opacity-60 ${
          checked ? "bg-indigo-600" : "bg-slate-300"
        }`}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}
