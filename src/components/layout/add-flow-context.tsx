"use client";

import { createContext, useContext } from "react";
import type { CreateKind } from "@/components/grid/cell-menu";

type AddFlowContextValue = {
  openAddAtCell: (kind: CreateKind, x: number, y: number) => void;
};

const AddFlowContext = createContext<AddFlowContextValue | null>(null);

export function AddFlowProvider({
  children,
  openAddAtCell,
}: {
  children: React.ReactNode;
  openAddAtCell: (kind: CreateKind, x: number, y: number) => void;
}) {
  return (
    <AddFlowContext.Provider value={{ openAddAtCell }}>
      {children}
    </AddFlowContext.Provider>
  );
}

export function useAddFlow(): AddFlowContextValue {
  const context = useContext(AddFlowContext);

  if (!context) {
    throw new Error("useAddFlow must be used within AddFlowProvider");
  }

  return context;
}
