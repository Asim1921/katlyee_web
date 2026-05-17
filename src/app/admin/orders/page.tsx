"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { WebShell } from "@/components/layout/WebShell";
import { RequireAuth } from "@/components/RequireAuth";
import { Spinner } from "@/components/ui/Spinner";
import { formatPkr } from "@/lib/currency";
import { netProfitForOrder } from "@/lib/firestore/analytics";
import {
  CustomerType,
  OrderRecord,
  customerTypeLabels,
} from "@/lib/models/types";

type StoredPayload = {
  periodOrders: (Omit<OrderRecord, "createdAt"> & { createdAt: string })[];
  messingByMenuId: Record<string, number>;
  period: string;
  type?: CustomerType;
};

export default function AdminOrdersPageWrapper() {
  return (
    <Suspense fallback={<Spinner label="Loading orders…" />}>
      <AdminOrdersPage />
    </Suspense>
  );
}

function AdminOrdersPage() {
  const params = useSearchParams();
  const key = params.get("key") ?? "";
  const [data, setData] = useState<StoredPayload | null>(null);

  useEffect(() => {
    if (!key) return;
    const raw = sessionStorage.getItem(key);
    if (raw) setData(JSON.parse(raw) as StoredPayload);
  }, [key]);

  const orders = useMemo(() => {
    if (!data) return [];
    let list: OrderRecord[] = data.periodOrders.map((o) => ({
      ...o,
      createdAt: new Date(o.createdAt),
    }));
    if (data.type) {
      list = list.filter((o) => o.customerType === data.type);
    }
    return list;
  }, [data]);

  const subtitle = data
    ? data.type
      ? `${customerTypeLabels[data.type]} · ${data.period}`
      : `All orders · ${data.period}`
    : "Open from the analytics dashboard";

  return (
    <RequireAuth>
      <WebShell title="Orders" subtitle={subtitle}>
        {!data ? (
          <p className="text-white/50">
            No order list loaded.{" "}
            <Link href="/" className="text-[var(--gold-light)] hover:underline">
              Go to analytics
            </Link>{" "}
            and click a stat card.
          </p>
        ) : orders.length === 0 ? (
          <p className="text-white/50">No orders in this view.</p>
        ) : (
          <section className="card overflow-hidden">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date & time</th>
                  <th>Staff</th>
                  <th>Customer</th>
                  <th className="text-right">Total</th>
                  <th className="text-right">Net profit</th>
                  <th>Items</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => {
                  const profit = netProfitForOrder(o, data.messingByMenuId);
                  return (
                    <tr key={o.id}>
                      <td className="whitespace-nowrap text-white/60">
                        {o.createdAt.toLocaleString()}
                      </td>
                      <td className="text-sm">{o.staffEmail}</td>
                      <td>{customerTypeLabels[o.customerType]}</td>
                      <td className="text-right font-bold text-[var(--gold-light)]">
                        {formatPkr(o.total)}
                      </td>
                      <td className="text-right">{formatPkr(profit)}</td>
                      <td className="max-w-md text-sm text-white/55">
                        {o.lines
                          .map((l) => `${l.quantity}× ${l.name}`)
                          .join(", ")}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        )}
      </WebShell>
    </RequireAuth>
  );
}
