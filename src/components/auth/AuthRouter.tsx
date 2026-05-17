"use client";

import { ReactNode } from "react";
import { LoginScreen } from "@/components/auth/LoginScreen";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { StaffShell } from "@/components/staff/StaffShell";
import { Spinner } from "@/components/ui/Spinner";
import { useApp } from "@/context/AppContext";

export function AuthRouter() {
  const { user, role, authLoading, roleLoading, firestoreError, signOut } =
    useApp();

  if (authLoading) {
    return (
      <div className="web-page-gradient flex min-h-screen items-center justify-center">
        <Spinner label="Loading…" />
      </div>
    );
  }

  if (!user) return <LoginScreen />;

  if (roleLoading) {
    return (
      <div className="web-page-gradient flex min-h-screen items-center justify-center">
        <Spinner label="Signing you in…" />
      </div>
    );
  }

  if (firestoreError) {
    return (
      <div className="web-page-gradient flex min-h-screen items-center justify-center p-8">
        <ErrorCard
          title="Firestore blocked this account"
          body={
            <>
              <p>{firestoreError}</p>
              <p className="mt-3 text-white/60">
                Publish Firestore rules from the Katlyee mobile project, then try
                again.
              </p>
            </>
          }
          onSignOut={signOut}
        />
      </div>
    );
  }

  if (!role) {
    return (
      <div className="web-page-gradient flex min-h-screen items-center justify-center p-8">
        <ErrorCard
          title="No role assigned"
          body={
            <p className="text-white/60">
              Add users/{user.uid} with role &quot;staff&quot; or &quot;admin&quot; in
              Firestore.
            </p>
          }
          onSignOut={signOut}
        />
      </div>
    );
  }

  if (role === "admin") return <AdminDashboard />;
  return <StaffShell />;
}

function ErrorCard({
  title,
  body,
  onSignOut,
}: {
  title: string;
  body: ReactNode;
  onSignOut: () => void;
}) {
  return (
    <article className="card-elevated w-full max-w-lg p-8 text-center">
      <h2 className="text-xl font-bold text-[var(--display)]">{title}</h2>
      <div className="mt-3 text-sm leading-relaxed text-white/70">{body}</div>
      <button
        type="button"
        className="btn btn-secondary mt-6"
        onClick={() => void onSignOut()}
      >
        Sign out
      </button>
    </article>
  );
}
