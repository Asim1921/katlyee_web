"use client";

import { useEffect, useMemo, useState } from "react";
import { WebShell } from "@/components/layout/WebShell";
import { RequireAuth } from "@/components/RequireAuth";
import { useApp } from "@/context/AppContext";
import { formatPkr } from "@/lib/currency";
import { OperatingCostExpense } from "@/lib/models/types";
import { getClientAuth } from "@/lib/firebase/client";

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function startOfWeekMonday(now: Date) {
  const day = now.getDay();
  const diff = day === 0 ? 6 : day - 1;
  const start = new Date(now);
  start.setDate(now.getDate() - diff);
  return startOfDay(start);
}

function endOfMonth(m: Date) {
  const next =
    m.getMonth() === 11
      ? new Date(m.getFullYear() + 1, 0, 1)
      : new Date(m.getFullYear(), m.getMonth() + 1, 1);
  return new Date(next.getTime() - 86400000);
}

export default function OperatingCostsPage() {
  const { firestore } = useApp();
  const [expenses, setExpenses] = useState<OperatingCostExpense[]>([]);
  const [tab, setTab] = useState(0);
  const [month, setMonth] = useState(() => {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), 1);
  });
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));

  const myUid = getClientAuth().currentUser?.uid ?? "";

  useEffect(() => {
    return firestore.subscribeOperatingCostExpenses(setExpenses);
  }, [firestore]);

  const { filtered, total, rangeLabel } = useMemo(() => {
    const now = new Date();
    const ranges = [
      { label: "Today", from: startOfDay(now), to: startOfDay(now) },
      { label: "This week", from: startOfWeekMonday(now), to: startOfDay(now) },
      {
        label: month.toLocaleString("en-US", { month: "long", year: "numeric" }),
        from: startOfDay(month),
        to: startOfDay(endOfMonth(month)),
      },
    ];
    const selected = ranges[tab];
    const list = expenses.filter((e) => {
      const d = startOfDay(e.date);
      return d >= selected.from && d <= selected.to;
    });
    list.sort((a, b) => b.date.getTime() - a.date.getTime());
    const sum = list.reduce((s, e) => s + e.amountPkr, 0);
    return { filtered: list, total: sum, rangeLabel: selected.label };
  }, [expenses, tab, month]);

  async function addExpense() {
    const amt = Number.parseFloat(amount);
    if (!title.trim() || Number.isNaN(amt) || amt < 0) return;
    await firestore.createOperatingCostExpense({
      title,
      amountPkr: amt,
      date: new Date(date),
      createdBy: myUid,
    });
    setShowForm(false);
    setTitle("");
    setAmount("");
  }

  return (
    <RequireAuth>
      <WebShell
        title="Operating costs"
        subtitle="Track daily expenses that affect profit calculations"
        actions={
          <button type="button" className="btn btn-primary" onClick={() => setShowForm(true)}>
            + Add expense
          </button>
        }
      >
        <div className="mb-6 flex flex-wrap items-center gap-4">
          <div className="segmented">
            <button type="button" data-active={tab === 0} onClick={() => setTab(0)}>
              Daily
            </button>
            <button type="button" data-active={tab === 1} onClick={() => setTab(1)}>
              Weekly
            </button>
            <button type="button" data-active={tab === 2} onClick={() => setTab(2)}>
              Monthly
            </button>
          </div>
          {tab === 2 && (
            <button
              type="button"
              className="btn btn-secondary text-sm"
              onClick={() => {
                const v = prompt("YYYY-MM", `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}`);
                if (!v) return;
                const [y, m] = v.split("-").map(Number);
                if (y && m) setMonth(new Date(y, m - 1, 1));
              }}
            >
              Change month
            </button>
          )}
          <p className="ml-auto text-2xl font-bold text-[var(--gold-light)]">
            {formatPkr(total)}
            <span className="ml-2 text-sm font-normal text-white/40">{rangeLabel}</span>
          </p>
        </div>

        <section className="card overflow-hidden">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Description</th>
                <th className="text-right">Amount</th>
                <th className="w-16" />
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-white/40">
                    No expenses in this period.
                  </td>
                </tr>
              ) : (
                filtered.map((e) => (
                  <tr key={e.id}>
                    <td className="text-white/60">
                      {e.date.toLocaleDateString()}
                    </td>
                    <td className="font-medium">{e.title}</td>
                    <td className="text-right font-semibold text-[var(--gold-light)]">
                      {formatPkr(e.amountPkr)}
                    </td>
                    <td>
                      {e.createdBy === myUid ? (
                        <button
                          type="button"
                          className="btn btn-danger text-xs"
                          onClick={() => {
                            if (confirm("Remove this expense?")) {
                              void firestore.deleteOperatingCostExpense(e.id);
                            }
                          }}
                        >
                          Delete
                        </button>
                      ) : null}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </section>

        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <form
              className="card-elevated w-full max-w-md p-6"
              onSubmit={(e) => {
                e.preventDefault();
                void addExpense();
              }}
            >
              <h3 className="text-lg font-bold">New expense</h3>
              <div className="mt-4 space-y-4">
                <div>
                  <label className="label">Title</label>
                  <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Amount (PKR)</label>
                    <input className="input" type="number" min={0} value={amount} onChange={(e) => setAmount(e.target.value)} required />
                  </div>
                  <div>
                    <label className="label">Date</label>
                    <input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
                  </div>
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-2">
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save expense
                </button>
              </div>
            </form>
          </div>
        )}
      </WebShell>
    </RequireAuth>
  );
}
