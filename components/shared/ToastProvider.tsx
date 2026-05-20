"use client";

import {
  createContext,
  useContext,
  useMemo,
  type ReactNode,
} from "react";
import { toast as sonnerToast } from "sonner";
import { Toaster } from "@/components/ui/sonner";

type ToastType = "success" | "error" | "warning" | "info";

type ToastContextValue = {
  toast: (type: ToastType, message: string) => void;
  success: (message: string) => void;
  error: (message: string) => void;
  warning: (message: string) => void;
  info: (message: string) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const value = useMemo<ToastContextValue>(
    () => ({
      toast: (type: ToastType, message: string) => {
        switch (type) {
          case "success":
            sonnerToast.success(message);
            break;
          case "error":
            sonnerToast.error(message);
            break;
          case "warning":
            sonnerToast.warning(message);
            break;
          case "info":
            sonnerToast.info(message);
            break;
          default:
            sonnerToast.message(message);
        }
      },
      success: (message: string) => sonnerToast.success(message),
      error: (message: string) => sonnerToast.error(message),
      warning: (message: string) => sonnerToast.warning(message),
      info: (message: string) => sonnerToast.info(message),
    }),
    [],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <Toaster position="top-right" richColors closeButton />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used inside ToastProvider");
  }
  return context;
}
