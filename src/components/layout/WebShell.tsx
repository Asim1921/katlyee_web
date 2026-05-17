"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { useApp } from "@/context/AppContext";
import { navForRole } from "./nav-config";

export function WebShell({
  children,
  title,
  subtitle,
  actions,
  flush,
}: {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
  /** No outer padding — for full-bleed POS layout */
  flush?: boolean;
}) {
  const pathname = usePathname();
  const { role, user, signOut } = useApp();
  if (!role) return <>{children}</>;

  const items = navForRole(role);

  return (
    <div className="web-page flex min-h-screen">
      <aside
        className="fixed inset-y-0 left-0 z-30 flex flex-col border-r border-[var(--border)] bg-[var(--surface)]"
        style={{ width: "var(--sidebar-width)" }}
      >
        <div className="flex h-[var(--header-height)] items-center gap-3 border-b border-[var(--border)] px-5">
          <Logo height={32} />
          <div>
            <p className="text-sm font-bold tracking-wide text-[var(--gold-light)]">
              Kaytlee
            </p>
            <p className="text-[10px] uppercase tracking-widest text-white/40">
              Web portal
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
          {items.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={`${item.href}-${item.label}`}
                href={item.href}
                className={`nav-item ${active ? "nav-item-active" : ""}`}
              >
                <span className="w-5 text-center text-base opacity-80" aria-hidden>
                  {item.icon}
                </span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[var(--border)] p-4">
          <p className="truncate text-xs text-white/40">Signed in as</p>
          <p className="truncate text-sm font-medium text-[var(--champagne)]">
            {user?.email ?? "—"}
          </p>
          <p className="mt-0.5 text-xs capitalize text-[var(--gold-muted)]">{role}</p>
          <button
            type="button"
            className="btn btn-ghost mt-3 w-full justify-center text-sm"
            onClick={() => void signOut()}
          >
            Sign out
          </button>
        </div>
      </aside>

      <div
        className="flex min-h-screen flex-1 flex-col"
        style={{ marginLeft: "var(--sidebar-width)" }}
      >
        {(title || actions) && (
          <header className="sticky top-0 z-20 flex h-[var(--header-height)] items-center justify-between gap-4 border-b border-[var(--border)] bg-[var(--surface-deep)]/95 px-8 backdrop-blur-md">
            <div>
              {title ? (
                <h1 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold text-[var(--display)]">
                  {title}
                </h1>
              ) : null}
              {subtitle ? (
                <p className="text-sm text-white/45">{subtitle}</p>
              ) : null}
            </div>
            {actions ? (
              <div className="flex shrink-0 items-center gap-2">{actions}</div>
            ) : null}
          </header>
        )}
        <main className={flush ? "flex-1 overflow-hidden" : "flex-1 p-8"}>
          {children}
        </main>
      </div>
    </div>
  );
}
