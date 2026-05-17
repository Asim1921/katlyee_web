"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { WebShell } from "@/components/layout/WebShell";
import { Spinner } from "@/components/ui/Spinner";
import { useApp } from "@/context/AppContext";
import { formatPkr } from "@/lib/currency";
import {
  aggregateSales,
  ordersInPeriod,
  startOfDay,
  startOfMonth,
  startOfWeekMonday,
} from "@/lib/firestore/analytics";
import {
  CustomerType,
  MenuItem,
  OperatingCostExpense,
  OrderRecord,
  SalesStats,
} from "@/lib/models/types";

const PERIODS = ["Today", "This week", "This month"] as const;

export function AdminDashboard() {
  const { firestore } = useApp();
  const [periodTab, setPeriodTab] = useState(0);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [expenses, setExpenses] = useState<OperatingCostExpense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    void firestore.ensureMenuSeededIfEmpty().catch(() => {});
  }, [firestore]);

  useEffect(() => {
    let pending = 3;
    const done = () => {
      pending -= 1;
      if (pending <= 0) setLoading(false);
    };
    const u1 = firestore.subscribeOrders((o) => { setOrders(o); done(); }, (e) => { setError(e.message); done(); });
    const u2 = firestore.subscribeMenu((m) => { setMenu(m); done(); }, () => done());
    const u3 = firestore.subscribeOperatingCostExpenses((x) => { setExpenses(x); done(); }, () => done());
    return () => { u1(); u2(); u3(); };
  }, [firestore]);

  const messingByMenuId = useMemo(
    () => Object.fromEntries(menu.map((m) => [m.id, m.messing])),
    [menu],
  );

  const periodFrom = useMemo(() => {
    const now = new Date();
    if (periodTab === 0) return startOfDay(now);
    if (periodTab === 1) return startOfWeekMonday(now);
    return startOfMonth(now);
  }, [periodTab]);

  const stats: SalesStats = useMemo(() => {
    const now = new Date();
    return aggregateSales(orders, periodFrom, {
      messingByMenuId,
      operatingCostExpenses: expenses,
      periodEnd: now,
    });
  }, [orders, periodFrom, messingByMenuId, expenses]);

  const periodOrders = useMemo(
    () => ordersInPeriod(orders, periodFrom),
    [orders, periodFrom],
  );

  const periodLabel = PERIODS[periodTab];

  if (loading) {
    return (
      <WebShell title="Sales analytics" subtitle="Loading live data from Firestore">
        <Spinner label="Loading orders…" />
      </WebShell>
    );
  }

  if (error) {
    return (
      <WebShell title="Sales analytics">
        <p className="alert-error">{error}</p>
      </WebShell>
    );
  }

  return (
    <WebShell
      title="Sales analytics"
      subtitle="Revenue, costs, and profit for the selected period"
      actions={
        <button
          type="button"
          className="btn btn-secondary"
          disabled={syncing}
          onClick={async () => {
            setSyncing(true);
            try {
              const n = await firestore.seedMenuFromBundle();
              alert(`Menu synced: ${n} items`);
            } catch (e) {
              alert(`Seed failed: ${e}`);
            } finally {
              setSyncing(false);
            }
          }}
        >
          {syncing ? "Syncing…" : "Sync menu to Firestore"}
        </button>
      }
    >
      <div className="segmented mb-8">
        {PERIODS.map((label, i) => (
          <button
            key={label}
            type="button"
            data-active={i === periodTab}
            onClick={() => setPeriodTab(i)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          label="Orders"
          value={String(stats.orderCount)}
          href={stats.orderCount > 0 ? buildOrdersLink(periodLabel, periodOrders, messingByMenuId) : undefined}
        />
        <StatTile
          label="Revenue"
          value={formatPkr(stats.revenue)}
          href={stats.orderCount > 0 ? buildOrdersLink(periodLabel, periodOrders, messingByMenuId) : undefined}
        />
        <StatTile label="Messing (COGS)" value={formatPkr(stats.cogsMessing)} />
        <StatTile
          label="Operating costs"
          value={formatPkr(stats.operatingCosts)}
          href="/operating-costs"
        />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatTile
          label="Net profit"
          value={formatPkr(stats.profit)}
          profitTone={stats.profit >= 0 ? "positive" : "negative"}
          large
        />
      </div>

      <section className="card mt-8 overflow-hidden">
        <div className="border-b border-[var(--border)] px-6 py-4">
          <h2 className="text-lg font-bold text-[var(--display)]">
            Breakdown by customer type · {periodLabel}
          </h2>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Type</th>
              <th className="text-right">Orders</th>
              <th className="text-right">Revenue</th>
              <th />
            </tr>
          </thead>
          <tbody>
            <BreakdownRow
              title="Civilian"
              orders={stats.civilianOrders}
              revenue={stats.civilianRevenue}
              href={
                stats.civilianOrders > 0
                  ? buildOrdersLink(periodLabel, periodOrders, messingByMenuId, "civilian")
                  : undefined
              }
            />
            <BreakdownRow
              title="Military"
              orders={stats.militaryOrders}
              revenue={stats.militaryRevenue}
              href={
                stats.militaryOrders > 0
                  ? buildOrdersLink(periodLabel, periodOrders, messingByMenuId, "military")
                  : undefined
              }
            />
          </tbody>
        </table>
      </section>
    </WebShell>
  );
}

function StatTile({
  label,
  value,
  href,
  profitTone,
  large,
}: {
  label: string;
  value: string;
  href?: string;
  profitTone?: "positive" | "negative";
  large?: boolean;
}) {
  const inner = (
    <article
      className={`stat-tile ${href ? "stat-tile-interactive" : ""} ${large ? "sm:col-span-2" : ""}`}
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-white/40">
        {label}
      </p>
      <p
        className={`mt-2 font-bold ${large ? "text-3xl" : "text-2xl"} ${
          profitTone === "negative"
            ? "text-[var(--error)]"
            : profitTone === "positive"
              ? "text-[var(--gold-light)]"
              : "text-[var(--display)]"
        }`}
      >
        {value}
      </p>
    </article>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}

function BreakdownRow({
  title,
  orders,
  revenue,
  href,
}: {
  title: string;
  orders: number;
  revenue: number;
  href?: string;
}) {
  const row = (
    <tr>
      <td className="font-semibold">{title}</td>
      <td className="text-right text-white/60">{orders}</td>
      <td className="text-right font-bold text-[var(--gold-light)]">
        {formatPkr(revenue)}
      </td>
      <td className="text-right text-sm text-white/35">
        {href ? "View orders →" : ""}
      </td>
    </tr>
  );
  return href ? (
    <Link href={href} className="contents">
      {row}
    </Link>
  ) : (
    row
  );
}

function buildOrdersLink(
  period: string,
  periodOrders: OrderRecord[],
  messingByMenuId: Record<string, number>,
  type?: CustomerType,
) {
  const key = `kaytlee-orders-${period}-${type ?? "all"}`;
  sessionStorage.setItem(
    key,
    JSON.stringify({
      periodOrders: periodOrders.map((o) => ({
        ...o,
        createdAt: o.createdAt.toISOString(),
      })),
      messingByMenuId,
      period,
      type,
    }),
  );
  const q = new URLSearchParams({ period, key });
  if (type) q.set("type", type);
  return `/admin/orders?${q.toString()}`;
}
