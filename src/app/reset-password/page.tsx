"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { sendPasswordResetEmail } from "firebase/auth";
import { Logo } from "@/components/Logo";
import { getClientAuth } from "@/lib/firebase/client";

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed.includes("@")) {
      setError("Enter a valid email");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await sendPasswordResetEmail(getClientAuth(), trimmed);
      setSent(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to send email");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="web-page-gradient flex min-h-screen items-center justify-center px-6">
      <article className="card-elevated w-full max-w-md p-8">
        <Logo height={40} />
        <h1 className="mt-4 text-xl font-bold text-[var(--display)]">Reset password</h1>
        <p className="mt-1 text-sm text-white/45">
          We&apos;ll email you a link to choose a new password.
        </p>
        {sent ? (
          <p className="mt-6 text-sm text-[var(--gold-light)]">
            Check your inbox for the reset link.
          </p>
        ) : (
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div>
              <label className="label">Work email</label>
              <input
                className="input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            {error ? <p className="alert-error">{error}</p> : null}
            <button type="submit" className="btn btn-primary w-full" disabled={busy}>
              {busy ? "Sending…" : "Send reset email"}
            </button>
          </form>
        )}
        <p className="mt-6 text-center text-sm">
          <Link href="/" className="text-[var(--gold-light)] hover:underline">
            ← Back to sign in
          </Link>
        </p>
      </article>
    </div>
  );
}
