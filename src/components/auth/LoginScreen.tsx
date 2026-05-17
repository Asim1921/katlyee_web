"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { Logo } from "@/components/Logo";
import { useApp } from "@/context/AppContext";

export function LoginScreen() {
  const { signIn } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Enter email and password");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await signIn(email, password);
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "message" in err
          ? String((err as { message: string }).message)
          : "Sign-in failed";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="web-page-gradient flex min-h-screen">
      <section className="relative hidden w-[48%] flex-col justify-between border-r border-[var(--border)] bg-[var(--surface)] p-12 lg:flex">
        <div>
          <Logo height={56} />
          <h1 className="brand-title mt-10 text-5xl">Kaytlee</h1>
          <p className="brand-tagline mt-3">Elevating taste</p>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-white/40">
          Web portal for café operations — staff point of sale, admin analytics,
          menu and team management. Same data as your mobile POS, optimized for
          desktop.
        </p>
        <p className="text-xs text-white/25">© Kaytlee · Internal use only</p>
      </section>

      <section className="flex flex-1 flex-col justify-center px-6 py-12 sm:px-12 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo height={48} />
            <h1 className="brand-title mt-4 text-3xl">Kaytlee</h1>
          </div>

          <h2 className="text-2xl font-bold text-[var(--display)]">Sign in</h2>
          <p className="mt-1 text-sm text-white/45">
            Use your work email and password
          </p>

          <form onSubmit={onSubmit} className="mt-8 space-y-5">
            <div>
              <label className="label" htmlFor="email">
                Work email
              </label>
              <input
                id="email"
                type="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                placeholder="you@kaytlee.com"
              />
            </div>
            <div>
              <label className="label" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </div>

            {error ? <p className="alert-error">{error}</p> : null}

            <button
              type="submit"
              className="btn btn-primary btn-lg w-full"
              disabled={loading}
            >
              {loading ? "Signing in…" : "Sign in to portal"}
            </button>

            <p className="text-right text-sm">
              <Link href="/reset-password" className="text-[var(--gold-light)] hover:underline">
                Forgot password?
              </Link>
            </p>
          </form>
        </div>
      </section>
    </div>
  );
}
