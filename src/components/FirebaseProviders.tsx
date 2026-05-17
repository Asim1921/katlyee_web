"use client";

import { ReactNode, useEffect } from "react";
import { AppProvider } from "@/context/AppContext";
import { SetupFirebase } from "@/components/SetupFirebase";
import { initFirebaseAnalytics } from "@/lib/firebase/analytics";
import { isFirebaseConfigured } from "@/lib/firebase/config";

export function FirebaseProviders({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (isFirebaseConfigured()) {
      void initFirebaseAnalytics();
    }
  }, []);

  if (!isFirebaseConfigured()) {
    return <SetupFirebase />;
  }
  return <AppProvider>{children}</AppProvider>;
}
