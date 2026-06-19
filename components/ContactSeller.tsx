"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";

export default function ContactSeller({
  listingId,
  recipientId,
  recipientName,
}: {
  listingId: string;
  recipientId: string;
  recipientName: string;
}) {
  const { status } = useSession();
  const [text, setText] = useState(
    `Hi ${recipientName.split(" ")[0]}, is this sublease still available?`
  );
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (status === "unauthenticated") {
    return (
      <div className="card p-5">
        <p className="text-sm text-slate-600">
          <Link href="/login" className="font-semibold text-indigo-600 hover:underline">
            Log in
          </Link>{" "}
          to message the lister.
        </p>
      </div>
    );
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingId, recipientId, messageText: text }),
    });
    setLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Could not send message.");
      return;
    }
    setSent(true);
  }

  if (sent) {
    return (
      <div className="card p-5">
        <p className="text-sm font-medium text-emerald-700">Message sent! 🎉</p>
        <Link href="/dashboard/messages" className="mt-2 inline-block text-sm font-semibold text-indigo-600 hover:underline">
          Go to your messages →
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={send} className="card space-y-3 p-5">
      <h3 className="font-semibold text-slate-900">Contact {recipientName.split(" ")[0]}</h3>
      {error && (
        <div className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>
      )}
      <textarea
        className="input min-h-28 resize-y"
        value={text}
        onChange={(e) => setText(e.target.value)}
        required
      />
      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
