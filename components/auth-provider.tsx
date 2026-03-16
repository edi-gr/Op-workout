"use client";

import { useEffect, useRef } from "react";
import { ensureSession } from "@/lib/supabase/client";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    ensureSession();

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js");
    }
  }, []);

  return <>{children}</>;
}
