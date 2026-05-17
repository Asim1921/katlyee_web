"use client";

import { useEffect, useState } from "react";
import { WebShell } from "@/components/layout/WebShell";
import { Spinner } from "@/components/ui/Spinner";
import { StaffCart } from "@/components/staff/StaffCart";
import { StaffMenu } from "@/components/staff/StaffMenu";
import { useApp } from "@/context/AppContext";
import { MenuItem } from "@/lib/models/types";

export function StaffShell() {
  const { firestore, setMenuSnapshot } = useApp();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [seedStarted, setSeedStarted] = useState(false);

  useEffect(() => {
    const unsub = firestore.subscribeMenu(
      (menu) => {
        setItems(menu);
        setMenuSnapshot(menu);
        setLoading(false);
        setError(null);
      },
      (e) => {
        setError(e.message);
        setLoading(false);
      },
    );
    return unsub;
  }, [firestore, setMenuSnapshot]);

  useEffect(() => {
    if (items.length > 0 || seedStarted || loading || error) return;
    setSeedStarted(true);
    void firestore.ensureMenuSeededIfEmpty().catch(() => setSeedStarted(false));
  }, [items.length, seedStarted, loading, error, firestore]);

  if (loading) {
    return (
      <WebShell title="Point of sale" flush>
        <Spinner label="Loading menu…" />
      </WebShell>
    );
  }

  if (error) {
    return (
      <WebShell title="Point of sale">
        <p className="alert-error">Could not load menu: {error}</p>
      </WebShell>
    );
  }

  return (
    <WebShell
      title="Point of sale"
      subtitle="Select items and complete the order in the panel on the right"
      flush
    >
      <div className="flex h-[calc(100vh-var(--header-height))] min-h-[520px]">
        <StaffMenu items={items} />
        <StaffCart />
      </div>
    </WebShell>
  );
}
