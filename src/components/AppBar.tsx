"use client";

import Link from "next/link";
import { ReactNode } from "react";
import { Logo } from "./Logo";

export function AppBar({
  title,
  showLogo = false,
  actions,
  backHref,
}: {
  title: string;
  showLogo?: boolean;
  actions?: ReactNode;
  backHref?: string;
}) {
  return (
    <header className="flex items-center gap-3 px-5 py-4">
      {backHref ? (
        <Link
          href={backHref}
          className="mr-1 text-[var(--champagne)] hover:text-[var(--gold-light)]"
          aria-label="Back"
        >
          ←
        </Link>
      ) : null}
      {showLogo ? <Logo height={36} /> : null}
      <h1 className="app-bar-title flex-1 truncate">{title}</h1>
      {actions ? (
        <div className="flex shrink-0 items-center gap-1">{actions}</div>
      ) : null}
    </header>
  );
}
