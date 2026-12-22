"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const inputCls =
  "w-full rounded-sm border border-ink-600 bg-ink-800 px-3 py-2 text-paper focus:border-gold";
const labelCls = "mb-1 block font-mono text-xs uppercase tracking-wider text-paper-dim";

export default function ChangePasswordForm({ email, temporary }: { email: string; temporary: boolean }) {
  const router = useRouter();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (next.length < 12) return setError("The new password needs at least 12 characters.");
    if (next !== confirm) return setError("The two new passwords don't match.");

    setSaving(true);
    const res = await fetch("/api/auth/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ current, next })
    }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : {};
    setSaving(false);

    if (!res || !res.ok) {
      setError(data.error || "Could not change the password.");
      return;
    }
    setCurrent("");
    setNext("");
    setConfirm("");
    setDone(true);
    if (temporary) {
      router.replace("/admin");
      router.refresh();
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {/* Ajuda o gerenciador de senhas do celular a salvar a nova senha no e-mail certo. */}
      <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
      <div>
        <label className={labelCls}>{temporary ? "Temporary password" : "Current password"}</label>
        <input
          type="password"
          autoComplete="current-password"
          required
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
          className={inputCls}
        />
      </div>
      <div>
        <label className={labelCls}>New password</label>
        <input
          type="password"
          autoComplete="new-password"
          required
          minLength={12}
          value={next}
          onChange={(e) => setNext(e.target.value)}
          className={inputCls}
        />
      </div>
      <div>
        <label className={labelCls}>New password again</label>
        <input
          type="password"
          autoComplete="new-password"
          required
          minLength={12}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          className={inputCls}
        />
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}
      {done && !temporary && <p className="text-sm text-moss">Password changed.</p>}

      <button
        type="submit"
        disabled={saving}
        className="w-full rounded-sm bg-gold px-4 py-2.5 text-sm font-medium text-ink-900 transition hover:bg-gold-light disabled:opacity-60"
      >
        {saving ? "Saving…" : "Save password"}
      </button>
    </form>
  );
}
