"use client";

import { useRouter } from "next/navigation";
import { ReactNode, useEffect } from "react";
import { AmbientBackground } from "@/components/AmbientBackground";
import { useApp } from "@/context/AppContext";

export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, authLoading } = useApp();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) router.replace("/");
  }, [authLoading, user, router]);

  if (authLoading || !user) {
    return (
      <AmbientBackground>
        <div className="flex min-h-dvh items-center justify-center">
          <span className="h-10 w-10 animate-spin rounded-full border-2 border-[var(--gold-light)] border-t-transparent" />
        </div>
      </AmbientBackground>
    );
  }

  return <>{children}</>;
}
