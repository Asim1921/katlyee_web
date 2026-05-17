export type UserRole = "admin" | "staff";

export function parseUserRole(value: string | undefined | null): UserRole | null {
  if (value === "admin" || value === "staff") return value;
  return null;
}

export type CustomerType = "civilian" | "military";

export const customerTypeLabels: Record<CustomerType, string> = {
  civilian: "Civilian",
  military: "Military (15% off)",
};

export function parseCustomerType(key: string | undefined | null): CustomerType {
  return key === "military" ? "military" : "civilian";
}

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  priceCivilian: number;
  priceMilitary: number;
  messing: number;
  sortOrder: number;
}

export function computeMilitaryPrice(civilian: number): number {
  return Math.round(civilian * 0.85);
}

export function priceFor(item: MenuItem, type: CustomerType): number {
  return type === "military" ? item.priceMilitary : item.priceCivilian;
}

export interface CartLine {
  menuItem: MenuItem;
  quantity: number;
}

export interface OrderLineSnapshot {
  menuItemId: string;
  name: string;
  category: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderRecord {
  id: string;
  customerType: CustomerType;
  lines: OrderLineSnapshot[];
  subtotal: number;
  total: number;
  createdAt: Date;
  staffUid: string;
  staffEmail: string;
}

export interface OrderCompletion {
  id: string;
  customerType: CustomerType;
  lines: OrderLineSnapshot[];
  subtotal: number;
}

export interface SalesStats {
  orderCount: number;
  revenue: number;
  civilianOrders: number;
  militaryOrders: number;
  civilianRevenue: number;
  militaryRevenue: number;
  cogsMessing: number;
  operatingCosts: number;
  profit: number;
}

export interface OperatingCostExpense {
  id: string;
  title: string;
  amountPkr: number;
  date: Date;
  createdBy: string;
  createdAt: Date;
}

export type OperatingCostRecurrence = "daily" | "weekly";

export interface OperatingCostEntry {
  id: string;
  title: string;
  amountPkr: number;
  recurrence: OperatingCostRecurrence;
  active: boolean;
  createdBy: string;
}
