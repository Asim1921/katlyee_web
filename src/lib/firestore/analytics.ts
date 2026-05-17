import { OperatingCostExpense, OrderRecord, SalesStats } from "../models/types";

export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function startOfWeekMonday(now: Date): Date {
  const day = now.getDay();
  const diff = day === 0 ? 6 : day - 1;
  const start = new Date(now);
  start.setDate(now.getDate() - diff);
  return startOfDay(start);
}

export function startOfMonth(now: Date): Date {
  return new Date(now.getFullYear(), now.getMonth(), 1);
}

export function ordersInPeriod(orders: OrderRecord[], from: Date): OrderRecord[] {
  return orders
    .filter((o) => o.createdAt > from)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

function sumOperatingExpensesInRange(
  expenses: OperatingCostExpense[],
  from: Date,
  end: Date,
): number {
  const startDay = startOfDay(from);
  const endDay = startOfDay(end);
  let total = 0;
  for (const e of expenses) {
    const d = startOfDay(e.date);
    if (d < startDay || d > endDay) continue;
    total += e.amountPkr;
  }
  return total;
}

function cogsMessing(
  orders: OrderRecord[],
  messingByMenuId: Record<string, number>,
): number {
  let cogs = 0;
  for (const o of orders) {
    for (const line of o.lines) {
      const unit = messingByMenuId[line.menuItemId] ?? 0;
      cogs += unit * line.quantity;
    }
  }
  return cogs;
}

export function aggregateSales(
  orders: OrderRecord[],
  from: Date,
  options?: {
    messingByMenuId?: Record<string, number>;
    operatingCostExpenses?: OperatingCostExpense[];
    periodEnd?: Date;
  },
): SalesStats {
  const filtered = orders.filter((o) => o.createdAt > from);
  let revenue = 0;
  let civOrders = 0;
  let milOrders = 0;
  let civRev = 0;
  let milRev = 0;
  for (const o of filtered) {
    revenue += o.total;
    if (o.customerType === "civilian") {
      civOrders++;
      civRev += o.total;
    } else {
      milOrders++;
      milRev += o.total;
    }
  }
  const end = options?.periodEnd ?? new Date();
  const messingMap = options?.messingByMenuId ?? {};
  const cogs =
    Object.keys(messingMap).length === 0
      ? 0
      : cogsMessing(filtered, messingMap);
  const op = options?.operatingCostExpenses
    ? sumOperatingExpensesInRange(options.operatingCostExpenses, from, end)
    : 0;
  return {
    orderCount: filtered.length,
    revenue,
    civilianOrders: civOrders,
    militaryOrders: milOrders,
    civilianRevenue: civRev,
    militaryRevenue: milRev,
    cogsMessing: cogs,
    operatingCosts: op,
    profit: revenue - cogs - op,
  };
}

export function messingCostForOrder(
  order: OrderRecord,
  messingByMenuId: Record<string, number>,
): number {
  let cogs = 0;
  for (const line of order.lines) {
    cogs += (messingByMenuId[line.menuItemId] ?? 0) * line.quantity;
  }
  return cogs;
}

export function netProfitForOrder(
  order: OrderRecord,
  messingByMenuId: Record<string, number>,
): number {
  return order.total - messingCostForOrder(order, messingByMenuId);
}
