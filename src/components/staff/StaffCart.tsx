"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useApp } from "@/context/AppContext";
import { formatPkr } from "@/lib/currency";
import { customerTypeLabels, priceFor } from "@/lib/models/types";

export function StaffCart() {
  const router = useRouter();
  const {
    cart,
    customerType,
    subtotal,
    addToCart,
    decrementLine,
    removeLine,
    completeOrder,
    hasCartItems,
  } = useApp();
  const [submitting, setSubmitting] = useState(false);

  return (
    <aside className="flex w-[380px] shrink-0 flex-col border-l border-[var(--border)] bg-[var(--surface-card)]">
      <DIV className="border-b border-[var(--border)] px-5 py-4">
        <h2 className="text-lg font-bold text-[var(--display)]">Current order</h2>
        <p className="mt-0.5 text-xs text-white/45">
          {customerTypeLabels[customerType]}
        </p>
      </DIV>

      {!hasCartItems ? (
        <DIV className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <p className="text-4xl opacity-20">🛒</p>
          <p className="mt-4 font-medium text-[var(--champagne)]/80">No items yet</p>
          <p className="mt-1 text-sm text-white/40">
            Add menu items from the table on the left
          </p>
        </DIV>
      ) : (
        <>
          <DIV className="min-h-0 flex-1 overflow-y-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th className="w-20 text-center">Qty</th>
                  <th className="w-24 text-right">Total</th>
                  <th className="w-10" />
                </tr>
              </thead>
              <tbody>
                {cart.map((line) => {
                  const unit = priceFor(line.menuItem, customerType);
                  const total = unit * line.quantity;
                  return (
                    <tr key={line.menuItem.id}>
                      <td>
                        <p className="font-medium leading-snug">{line.menuItem.name}</p>
                        <p className="text-xs text-white/40">
                          {formatPkr(unit)} each
                        </p>
                      </td>
                      <td>
                        <DIV className="flex items-center justify-center gap-0.5">
                          <button
                            type="button"
                            className="btn btn-secondary h-7 w-7 min-w-7 p-0 text-xs"
                            onClick={() => decrementLine(line.menuItem)}
                          >
                            −
                          </button>
                          <span className="min-w-[1.25rem] text-center text-sm font-bold">
                            {line.quantity}
                          </span>
                          <button
                            type="button"
                            className="btn btn-secondary h-7 w-7 min-w-7 p-0 text-xs"
                            onClick={() => addToCart(line.menuItem)}
                          >
                            +
                          </button>
                        </DIV>
                      </td>
                      <td className="text-right font-semibold text-[var(--gold-light)]">
                        {formatPkr(total)}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-ghost h-7 w-7 min-w-7 p-0 text-[var(--error)]"
                          title="Remove"
                          onClick={() => removeLine(line.menuItem)}
                        >
                          ×
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </DIV>

          <DIV className="border-t border-[var(--border)] bg-[var(--surface-deep)] p-5">
            <DIV className="flex items-end justify-between">
              <span className="text-sm text-white/50">Subtotal</span>
              <span className="text-2xl font-bold text-[var(--gold-light)]">
                {formatPkr(subtotal)}
              </span>
            </DIV>
            <button
              type="button"
              className="btn btn-primary btn-lg mt-4 w-full"
              disabled={submitting}
              onClick={async () => {
                setSubmitting(true);
                const result = await completeOrder();
                setSubmitting(false);
                if (result) {
                  sessionStorage.setItem(
                    "kaytlee-receipt",
                    JSON.stringify(result),
                  );
                  router.push("/receipt");
                }
              }}
            >
              {submitting ? "Processing…" : "Complete order"}
            </button>
          </DIV>
        </>
      )}
    </aside>
  );
}

function DIV({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return <div className={className}>{children}</div>;
}
