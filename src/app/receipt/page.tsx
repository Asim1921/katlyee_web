"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { WebShell } from "@/components/layout/WebShell";
import { RequireAuth } from "@/components/RequireAuth";
import { Logo } from "@/components/Logo";
import { formatPkr } from "@/lib/currency";
import { OrderCompletion, customerTypeLabels } from "@/lib/models/types";

export default function ReceiptPage() {
  const [completion, setCompletion] = useState<OrderCompletion | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem("kaytlee-receipt");
    if (raw) {
      try {
        setCompletion(JSON.parse(raw) as OrderCompletion);
      } catch {
        setCompletion(null);
      }
    }
  }, []);

  const ts = new Date().toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <RequireAuth>
      <WebShell
        title="Order receipt"
        subtitle={completion ? `Order #${completion.id}` : undefined}
        actions={
          completion ? (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => window.print()}
            >
              Print
            </button>
          ) : undefined
        }
      >
        {!completion ? (
          <p className="text-white/50">No receipt data. Complete an order from POS first.</p>
        ) : (
          <article className="card-elevated mx-auto max-w-2xl p-10 print:border-0 print:shadow-none">
            <div className="flex items-start justify-between border-b border-[var(--border)] pb-6">
              <div>
                <Logo height={48} />
                <h2 className="brand-title mt-3 text-3xl">Kaytlee</h2>
                <p className="brand-tagline">Elevating taste</p>
              </div>
              <div className="text-right text-sm text-white/50">
                <p>{ts}</p>
                <p className="mt-2 font-mono text-[var(--gold-light)]">
                  #{completion.id}
                </p>
              </div>
            </div>

            <p className="mt-6 text-sm">
              <span className="text-white/45">Customer: </span>
              <span className="font-semibold text-[var(--champagne)]">
                {customerTypeLabels[completion.customerType]}
              </span>
            </p>

            <table className="data-table mt-6">
              <thead>
                <tr>
                  <th>Item</th>
                  <th className="text-center w-16">Qty</th>
                  <th className="text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {completion.lines.map((l) => (
                  <tr key={`${l.menuItemId}-${l.name}`}>
                    <td>{l.name}</td>
                    <td className="text-center">{l.quantity}</td>
                    <td className="text-right font-medium">
                      {formatPkr(l.lineTotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={2} className="pt-4 text-right font-bold">
                    Total
                  </td>
                  <td className="pt-4 text-right text-xl font-bold text-[var(--gold-light)]">
                    {formatPkr(completion.subtotal)}
                  </td>
                </tr>
              </tfoot>
            </table>

            <p className="mt-8 text-center text-sm italic text-white/40">
              Thank you for visiting Kaytlee.
            </p>

            <div className="mt-8 flex justify-center gap-3 print:hidden">
              <Link href="/" className="btn btn-primary">
                New order
              </Link>
            </div>
          </article>
        )}
      </WebShell>
    </RequireAuth>
  );
}
