"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";

type ProfileValues = {
  name: string;
  email: string;
  pronouns: string;
  phone: string;
  university: string;
  bio: string;
  profileImageUrl: string;
};

export default function ProfileForm({ initial }: { initial: ProfileValues }) {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  function field<K extends keyof ProfileValues>(key: K) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));
  }

  async function uploadAvatar(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const sigRes = await fetch("/api/upload", { method: "POST" });
      if (!sigRes.ok) {
        const d = await sigRes.json().catch(() => ({}));
        throw new Error(d.error ?? "Upload not available.");
      }
      const { signature, timestamp, apiKey, cloudName, folder } = await sigRes.json();
      const fd = new FormData();
      fd.append("file", file);
      fd.append("api_key", apiKey);
      fd.append("timestamp", String(timestamp));
      fd.append("signature", signature);
      fd.append("folder", folder);
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: "POST", body: fd }
      );
      if (!res.ok) throw new Error("Cloudinary rejected the upload.");
      const json = await res.json();
      setForm((f) => ({ ...f, profileImageUrl: json.secure_url }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setStatus("saving");
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        pronouns: form.pronouns,
        phone: form.phone,
        university: form.university,
        bio: form.bio,
        profileImageUrl: form.profileImageUrl || null,
      }),
    });
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      setError(d.error ?? "Could not save profile.");
      setStatus("idle");
      return;
    }
    setStatus("saved");
    router.refresh();
    setTimeout(() => setStatus("idle"), 2000);
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-5 p-6">
      {error && (
        <div className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>
      )}

      <div className="flex items-center gap-4">
        <div className="relative h-20 w-20 overflow-hidden rounded-full bg-indigo-100">
          {form.profileImageUrl ? (
            <Image src={form.profileImageUrl} alt="Profile" fill sizes="80px" className="object-cover" />
          ) : (
            <span className="grid h-full w-full place-items-center text-2xl font-semibold text-indigo-700">
              {form.name?.[0]?.toUpperCase() ?? "U"}
            </span>
          )}
        </div>
        <label className="btn-secondary cursor-pointer">
          {uploading ? "Uploading…" : "Change photo"}
          <input type="file" accept="image/*" className="hidden" onChange={uploadAvatar} disabled={uploading} />
        </label>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Name</label>
          <input className="input" required value={form.name} onChange={field("name")} />
        </div>
        <div>
          <label className="label">Email</label>
          <input className="input bg-slate-50" value={form.email} disabled />
        </div>
        <div>
          <label className="label">Pronouns</label>
          <input className="input" value={form.pronouns} onChange={field("pronouns")} placeholder="they/them" />
        </div>
        <div>
          <label className="label">Phone</label>
          <input className="input" value={form.phone} onChange={field("phone")} />
        </div>
        <div className="sm:col-span-2">
          <label className="label">University</label>
          <input className="input" required value={form.university} onChange={field("university")} />
        </div>
        <div className="sm:col-span-2">
          <label className="label">Bio</label>
          <textarea className="input min-h-24 resize-y" value={form.bio} onChange={field("bio")} placeholder="Tell others a bit about yourself…" />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button type="submit" disabled={status === "saving"} className="btn-primary">
          {status === "saving" ? "Saving…" : "Save changes"}
        </button>
        {status === "saved" && <span className="text-sm text-emerald-600">Saved ✓</span>}
      </div>
    </form>
  );
}
