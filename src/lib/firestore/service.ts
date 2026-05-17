import {
  Firestore,
  Timestamp,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  writeBatch,
  deleteDoc,
  Unsubscribe,
} from "firebase/firestore";
import { docIdFor, seedDocuments } from "../menu-seed";
import {
  CustomerType,
  MenuItem,
  OperatingCostExpense,
  OrderLineSnapshot,
  OrderRecord,
  UserRole,
  parseUserRole,
} from "../models/types";
import {
  menuItemFromDoc,
  menuItemToFirestore,
  operatingCostExpenseFromDoc,
  orderRecordFromDoc,
  orderToFirestore,
} from "./parsers";

export class FirestoreService {
  constructor(private readonly db: Firestore) {}

  private menuCol() {
    return collection(this.db, "menu");
  }
  private ordersCol() {
    return collection(this.db, "orders");
  }
  private usersCol() {
    return collection(this.db, "users");
  }
  private staffDirCol() {
    return collection(this.db, "staff_directory");
  }
  private operatingCostExpensesCol() {
    return collection(this.db, "operating_cost_expenses");
  }

  subscribeMenu(onData: (items: MenuItem[]) => void, onError?: (e: Error) => void): Unsubscribe {
    const q = query(this.menuCol(), orderBy("sort_order"));
    return onSnapshot(
      q,
      (snap) => onData(snap.docs.map(menuItemFromDoc)),
      (err) => onError?.(err),
    );
  }

  subscribeOrders(
    onData: (orders: OrderRecord[]) => void,
    onError?: (e: Error) => void,
    max = 800,
  ): Unsubscribe {
    const q = query(this.ordersCol(), orderBy("created_at", "desc"), limit(max));
    return onSnapshot(
      q,
      (snap) => onData(snap.docs.map(orderRecordFromDoc)),
      (err) => onError?.(err),
    );
  }

  subscribeOperatingCostExpenses(
    onData: (items: OperatingCostExpense[]) => void,
    onError?: (e: Error) => void,
    max = 800,
  ): Unsubscribe {
    const q = query(
      this.operatingCostExpensesCol(),
      orderBy("date", "desc"),
      limit(max),
    );
    return onSnapshot(
      q,
      (snap) => onData(snap.docs.map(operatingCostExpenseFromDoc)),
      (err) => onError?.(err),
    );
  }

  subscribeStaffDirectory(
    onData: (rows: { id: string; email: string; uid: string }[]) => void,
    onError?: (e: Error) => void,
  ): Unsubscribe {
    return onSnapshot(
      this.staffDirCol(),
      (snap) => {
        const rows = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            email: (data.email as string) ?? "",
            uid: (data.uid as string) ?? d.id,
          };
        });
        rows.sort((a, b) => a.email.localeCompare(b.email));
        onData(rows);
      },
      (err) => onError?.(err),
    );
  }

  async fetchUserRole(uid: string): Promise<UserRole | null> {
    const snap = await getDoc(doc(this.usersCol(), uid));
    return parseUserRole(snap.data()?.role as string);
  }

  async ensureUserDocumentAndFetchRole(
    uid: string,
    email: string | null,
  ): Promise<UserRole | null> {
    const ref = doc(this.usersCol(), uid);
    let snap = await getDoc(ref);
    if (!snap.exists()) {
      const batch = writeBatch(this.db);
      batch.set(ref, { email: email ?? "", role: "staff" });
      batch.set(doc(this.staffDirCol(), uid), {
        uid,
        email: email ?? "",
      });
      await batch.commit();
      snap = await getDoc(ref);
    }
    const role = parseUserRole(snap.data()?.role as string);
    if (role === "staff") {
      const dirRef = doc(this.staffDirCol(), uid);
      const dirSnap = await getDoc(dirRef);
      if (!dirSnap.exists()) {
        await setDoc(dirRef, { uid, email: email ?? "" });
      }
    }
    return role;
  }

  async provisionStaffUserDocument(uid: string, email: string): Promise<void> {
    const trimmed = email.trim();
    const batch = writeBatch(this.db);
    batch.set(doc(this.usersCol(), uid), { email: trimmed, role: "staff" });
    batch.set(doc(this.staffDirCol(), uid), { uid, email: trimmed });
    await batch.commit();
  }

  async isMenuEmpty(): Promise<boolean> {
    const snap = await getDocs(query(this.menuCol(), limit(1)));
    return snap.empty;
  }

  async ensureMenuSeededIfEmpty(): Promise<number> {
    if (!(await this.isMenuEmpty())) return 0;
    return this.seedMenuFromBundle();
  }

  async seedMenuFromBundle(): Promise<number> {
    const batch = writeBatch(this.db);
    let count = 0;
    for (const data of seedDocuments()) {
      const name = data.name as string;
      const category = data.category as string;
      const id = docIdFor(category, name);
      batch.set(doc(this.menuCol(), id), data, { merge: true });
      count++;
    }
    await batch.commit();
    return count;
  }

  async createMenuItem(params: {
    name: string;
    category: string;
    priceCivilian: number;
    priceMilitary?: number;
    sortOrder: number;
    messing?: number;
  }): Promise<string> {
    const ref = doc(this.menuCol());
    const mil =
      params.priceMilitary ?? Math.round(params.priceCivilian * 0.85);
    await setDoc(ref, {
      name: params.name.trim(),
      category: params.category.trim(),
      price_civilian: params.priceCivilian,
      price_military: mil,
      messing: params.messing ?? 0,
      sort_order: params.sortOrder,
    });
    return ref.id;
  }

  async saveMenuItem(item: MenuItem): Promise<void> {
    await setDoc(doc(this.menuCol(), item.id), menuItemToFirestore(item));
  }

  async deleteMenuItem(id: string): Promise<void> {
    await deleteDoc(doc(this.menuCol(), id));
  }

  async submitOrder(params: {
    customerType: CustomerType;
    lines: OrderLineSnapshot[];
    subtotal: number;
    total: number;
    staffUid: string;
    staffEmail: string;
  }): Promise<string> {
    const ref = doc(this.ordersCol());
    const record: Omit<OrderRecord, "id"> = {
      customerType: params.customerType,
      lines: params.lines,
      subtotal: params.subtotal,
      total: params.total,
      createdAt: new Date(),
      staffUid: params.staffUid,
      staffEmail: params.staffEmail,
    };
    await setDoc(ref, orderToFirestore(record));
    return ref.id;
  }

  async createOperatingCostExpense(params: {
    title: string;
    amountPkr: number;
    date: Date;
    createdBy: string;
  }): Promise<string> {
    const ref = doc(this.operatingCostExpensesCol());
    const d = params.date;
    await setDoc(ref, {
      title: params.title.trim(),
      amount_pkr: params.amountPkr,
      date: Timestamp.fromDate(new Date(d.getFullYear(), d.getMonth(), d.getDate())),
      created_by: params.createdBy,
      created_at: Timestamp.fromDate(new Date()),
    });
    return ref.id;
  }

  async deleteOperatingCostExpense(id: string): Promise<void> {
    await deleteDoc(doc(this.operatingCostExpensesCol(), id));
  }
}
