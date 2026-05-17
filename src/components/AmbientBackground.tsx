"use client";

import { ReactNode } from "react";

export function AmbientBackground({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-dvh">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 bg-gradient-to-br from-[var(--bg-top)] via-[var(--surface)] via-35% to-[var(--bg-bottom)]"
      />
      <div
        aria-hidden
        className="pointer-events-none fixed -right-20 -top-24 -z-10 h-[260px] w-[260px] rounded-full bg-[var(--gold)]/[0.07]"
      />
      <div
        aria-hidden
        className="pointer-events-none fixed -left-14 bottom-28 -z-10 h-[180px] w-[180px] rounded-full bg-[var(--champagne)]/[0.04]"
      />
      {children}
    </div>
  );
}
