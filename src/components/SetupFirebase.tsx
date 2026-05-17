"use client";

import { Logo } from "@/components/Logo";

const CONSOLE_URL =
  "https://console.firebase.google.com/project/kaytlee/settings/general";

export function SetupFirebase() {
  return (
    <div className="web-page-gradient flex min-h-screen items-center justify-center p-8">
      <article className="card-elevated max-w-lg p-8">
        <Logo height={48} />
        <h1 className="mt-4 text-xl font-bold text-[var(--display)]">
          Firebase setup required
        </h1>
        <p className="mt-2 text-sm text-white/55">
          Add your Web app <code className="text-[var(--gold-light)]">appId</code> to{" "}
          <code className="text-[var(--gold-light)]">.env.local</code>, then restart the
          dev server.
        </p>
        <a
          href={CONSOLE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary mt-6 inline-flex"
        >
          Open Firebase Console
        </a>
      </article>
    </div>
  );
}
