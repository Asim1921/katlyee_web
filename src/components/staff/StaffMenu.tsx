"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/context/AppContext";
import { formatPkr } from "@/lib/currency";
import { MenuItem, priceFor } from "@/lib/models/types";

export function StaffMenu({ items }: { items: MenuItem[] }) {
  const { customerType, setCustomerType, cart, addToCart, decrementLine } = useApp();
  const categories = useMemo(() => {
    const s = Array.from(new Set(items.map((i) => i.category)));
    s.sort();
    return s;
  }, [items]);
  const [activeCat, setActiveCat] = useState(categories[0] ?? "");
  const catItems = items.filter((i) => i.category === activeCat);

  const qtyInCart = (id: string) =>
    cart.find((l) => l.menuItem.id === id)?.quantity ?? 0;

  return (
    <DIV className="flex h-full min-h-0 flex-1 flex-col">
      <DIV className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] bg-[var(--surface-card)] px-6 py-4">
        <DIV>
          <p className="text-xs font-semibold uppercase tracking-wider text-white/40">
            Customer pricing
          </p>
          <DIV className="segmented mt-2">
            <button
              type="button"
              data-active={customerType === "civilian"}
              onClick={() => setCustomerType("civilian")}
            >
              Civilian
            </button>
            <button
              type="button"
              data-active={customerType === "military"}
              onClick={() => setCustomerType("military")}
            >
              Military (15% off)
            </button>
          </DIV>
        </DIV>
        <p className="text-sm text-white/45">
          Click + to add items · quantities sync with the order panel
        </p>
      </DIV>

      <DIV className="flex min-h-0 flex-1">
        <aside className="w-52 shrink-0 overflow-y-auto border-r border-[var(--border)] bg-[var(--surface-deep)] p-3">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCat(cat)}
              className={`mb-0.5 w-full rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                cat === activeCat
                  ? "bg-[var(--gold)]/15 font-semibold text-[var(--gold-light)]"
                  : "text-white/55 hover:bg-white/5 hover:text-white/80"
              }`}
            >
              {cat}
            </button>
          ))}
        </aside>

        <DIV className="min-w-0 flex-1 overflow-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Item</th>
                <th className="w-28 text-right">Price</th>
                <th className="w-36 text-center">Qty</th>
                <th className="w-28 text-right">Line</th>
              </tr>
            </thead>
            <tbody>
              {catItems.map((it) => {
                const unit = priceFor(it, customerType);
                const qty = qtyInCart(it.id);
                return (
                  <tr key={it.id}>
                    <td className="font-medium text-[var(--champagne)]">{it.name}</td>
                    <td className="text-right font-semibold text-[var(--gold-light)]">
                      {formatPkr(unit)}
                    </td>
                    <td>
                      <DIV className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          className="btn btn-secondary h-8 w-8 min-w-8 p-0"
                          onClick={() => decrementLine(it)}
                          disabled={qty === 0}
                        >
                          −
                        </button>
                        <span className="min-w-[2rem] text-center font-bold">{qty}</span>
                        <button
                          type="button"
                          className="btn btn-primary h-8 w-8 min-w-8 p-0"
                          onClick={() => addToCart(it)}
                        >
                          +
                        </button>
                      </DIV>
                    </td>
                    <td className="text-right text-white/70">
                      {qty > 0 ? formatPkr(unit * qty) : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {catItems.length === 0 && (
            <p className="p-12 text-center text-white/40">No items in this category.</p>
          )}
        </DIV>
      </DIV>
    </DIV>
  );
}

/** Avoid accidental `motion` tag typos — alias for div */
function DIV({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return <div className={className}>{children}</div>;
}
