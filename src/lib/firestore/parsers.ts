import {
  DocumentData,
  DocumentSnapshot,
  QueryDocumentSnapshot,
  Timestamp,
} from "firebase/firestore";
import {
  CustomerType,
  MenuItem,
  OperatingCostExpense,
  OrderLineSnapshot,
  OrderRecord,
  parseCustomerType,
} from "../models/types";

function asDouble(v: unknown): number {
  if (v == null) return 0;
  if (typeof v === "number") return v;
  return Number.parseFloat(String(v)) || 0;
}

export function menuItemFromDoc(
  doc: QueryDocumentSnapshot<DocumentData> | DocumentSnapshot<DocumentData>,
): MenuItem {
  const data = doc.data() ?? {};
  const civilian = asDouble(data.price_civilian);
  const militaryStored = data.price_military;
  const military =
    militaryStored != null ? asDouble(militaryStored) : Math.round(civilian * 0.85);
  return {
    id: doc.id,
    name: (data.name as string) ?? "Item",
    category: (data.category as string) ?? "General",
    priceCivilian: civilian,
    priceMilitary: military,
    messing: asDouble(data.messing),
    sortOrder: (data.sort_order as number) ?? 0,
  };
}

export function orderRecordFromDoc(
  doc: QueryDocumentSnapshot<DocumentData>,
): OrderRecord {
  const data = doc.data();
  const linesRaw = (data.lines as unknown[]) ?? [];
  const lines: OrderLineSnapshot[] = linesRaw.map((e) => {
    const m = e as Record<string, unknown>;
    return {
      menuItemId: (m.menu_item_id as string) ?? "",
      name: (m.name as string) ?? "",
      category: (m.category as string) ?? "",
      quantity: (m.quantity as number) ?? 0,
      unitPrice: asDouble(m.unit_price),
      lineTotal: asDouble(m.line_total),
    };
  });
  const createdAt = (data.created_at as Timestamp)?.toDate() ?? new Date();
  return {
    id: doc.id,
    customerType: parseCustomerType(data.customer_type as string),
    lines,
    subtotal: asDouble(data.subtotal),
    total: asDouble(data.total),
    createdAt,
    staffUid: (data.staff_uid as string) ?? "",
    staffEmail: (data.staff_email as string) ?? "",
  };
}

export function operatingCostExpenseFromDoc(
  doc: QueryDocumentSnapshot<DocumentData>,
): OperatingCostExpense {
  const data = doc.data();
  return {
    id: doc.id,
    title: (data.title as string) ?? "",
    amountPkr: asDouble(data.amount_pkr),
    date: (data.date as Timestamp)?.toDate() ?? new Date(),
    createdBy: (data.created_by as string) ?? "",
    createdAt: (data.created_at as Timestamp)?.toDate() ?? new Date(),
  };
}

export function menuItemToFirestore(item: MenuItem): Record<string, unknown> {
  return {
    name: item.name,
    category: item.category,
    price_civilian: item.priceCivilian,
    price_military: item.priceMilitary,
    messing: item.messing,
    sort_order: item.sortOrder,
  };
}

export function orderToFirestore(
  record: Omit<OrderRecord, "id">,
): Record<string, unknown> {
  return {
    customer_type: record.customerType,
    lines: record.lines.map((l) => ({
      menu_item_id: l.menuItemId,
      name: l.name,
      category: l.category,
      quantity: l.quantity,
      unit_price: l.unitPrice,
      line_total: l.lineTotal,
    })),
    subtotal: record.subtotal,
    total: record.total,
    created_at: Timestamp.fromDate(record.createdAt),
    staff_uid: record.staffUid,
    staff_email: record.staffEmail,
  };
}

export type { CustomerType };
