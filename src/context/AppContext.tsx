"use client";

import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
} from "firebase/auth";
import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getClientAuth, getClientFirestore } from "@/lib/firebase/client";
import { FirestoreService } from "@/lib/firestore/service";
import {
  CartLine,
  CustomerType,
  MenuItem,
  OrderCompletion,
  OrderLineSnapshot,
  UserRole,
  priceFor,
} from "@/lib/models/types";

type AppContextValue = {
  user: User | null;
  role: UserRole | null;
  authLoading: boolean;
  roleLoading: boolean;
  firestoreError: string | null;
  customerType: CustomerType;
  cart: CartLine[];
  menu: MenuItem[];
  hasCartItems: boolean;
  subtotal: number;
  firestore: FirestoreService;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  setCustomerType: (t: CustomerType) => void;
  setMenuSnapshot: (items: MenuItem[]) => void;
  addToCart: (item: MenuItem) => void;
  decrementLine: (item: MenuItem) => void;
  removeLine: (item: MenuItem) => void;
  clearCart: () => void;
  completeOrder: () => Promise<OrderCompletion | null>;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const firestore = useMemo(
    () => new FirestoreService(getClientFirestore()),
    [],
  );
  const auth = useMemo(() => getClientAuth(), []);

  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [roleLoading, setRoleLoading] = useState(false);
  const [firestoreError, setFirestoreError] = useState<string | null>(null);
  const [customerType, setCustomerType] = useState<CustomerType>("civilian");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);

  const resolveRole = useCallback(
    async (u: User) => {
      setRoleLoading(true);
      setFirestoreError(null);
      try {
        await u.getIdToken();
        const r = await firestore.ensureUserDocumentAndFetchRole(
          u.uid,
          u.email,
        );
        setRole(r);
      } catch (e) {
        setRole(null);
        setFirestoreError(e instanceof Error ? e.message : String(e));
      } finally {
        setRoleLoading(false);
      }
    },
    [firestore],
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
      if (!u) {
        setRole(null);
        setRoleLoading(false);
        setFirestoreError(null);
        setCart([]);
        setCustomerType("civilian");
        return;
      }
      void resolveRole(u);
    });
    return unsub;
  }, [auth, resolveRole]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    },
    [auth],
  );

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
    setRole(null);
    setCart([]);
    setCustomerType("civilian");
  }, [auth]);

  const addToCart = useCallback((item: MenuItem) => {
    setCart((prev) => {
      const idx = prev.findIndex((l) => l.menuItem.id === item.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        return next;
      }
      return [...prev, { menuItem: item, quantity: 1 }];
    });
  }, []);

  const decrementLine = useCallback((item: MenuItem) => {
    setCart((prev) => {
      const idx = prev.findIndex((l) => l.menuItem.id === item.id);
      if (idx < 0) return prev;
      if (prev[idx].quantity > 1) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity - 1 };
        return next;
      }
      return prev.filter((_, i) => i !== idx);
    });
  }, []);

  const removeLine = useCallback((item: MenuItem) => {
    setCart((prev) => prev.filter((l) => l.menuItem.id !== item.id));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const subtotal = useMemo(
    () =>
      cart.reduce(
        (s, l) => s + priceFor(l.menuItem, customerType) * l.quantity,
        0,
      ),
    [cart, customerType],
  );

  const completeOrder = useCallback(async (): Promise<OrderCompletion | null> => {
    if (!user || cart.length === 0) return null;
    const lines: OrderLineSnapshot[] = cart.map((l) => {
      const unit = priceFor(l.menuItem, customerType);
      return {
        menuItemId: l.menuItem.id,
        name: l.menuItem.name,
        category: l.menuItem.category,
        quantity: l.quantity,
        unitPrice: unit,
        lineTotal: unit * l.quantity,
      };
    });
    const total = subtotal;
    const id = await firestore.submitOrder({
      customerType,
      lines,
      subtotal: total,
      total,
      staffUid: user.uid,
      staffEmail: user.email ?? "",
    });
    setCart([]);
    return { id, customerType, lines, subtotal: total };
  }, [user, cart, customerType, subtotal, firestore]);

  const value: AppContextValue = {
    user,
    role,
    authLoading,
    roleLoading,
    firestoreError,
    customerType,
    cart,
    menu,
    hasCartItems: cart.length > 0,
    subtotal,
    firestore,
    signIn,
    signOut,
    setCustomerType,
    setMenuSnapshot: setMenu,
    addToCart,
    decrementLine,
    removeLine,
    clearCart,
    completeOrder,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
