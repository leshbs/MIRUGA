"use client";

import { createContext, useContext, useState } from "react";
import { initialApprovals, type Approval } from "@/lib/data";

type Store = { items: Approval[]; decide: (id: string, status: "Disetujui" | "Ditolak", reason?: string) => void };
const ApprovalsContext = createContext<Store | null>(null);

/** Keeps approval decisions while the user moves between pages. Resets on reload. */
export function ApprovalsProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState(initialApprovals);
  const decide: Store["decide"] = (id, status, reason) => setItems((current) => current.map((item) => item.id === id ? { ...item, status, reason } : item));
  return <ApprovalsContext.Provider value={{ items, decide }}>{children}</ApprovalsContext.Provider>;
}

export function useApprovals() {
  const store = useContext(ApprovalsContext);
  if (!store) throw new Error("useApprovals harus dipakai di dalam ApprovalsProvider");
  return store;
}
