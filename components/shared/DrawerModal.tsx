"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

type DrawerModalProps = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  size?: "sm" | "md" | "lg" | "xl";
  children: ReactNode;
  footer?: ReactNode;
};

const sizeMap = {
  sm: "sm:max-w-[360px]",
  md: "sm:max-w-[480px]",
  lg: "sm:max-w-[600px]",
  xl: "sm:max-w-[720px]",
};

export function DrawerModal({
  isOpen,
  onClose,
  title,
  description,
  size = "md",
  children,
  footer,
}: DrawerModalProps) {
  return (
    <Sheet
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent
        side="right"
        className={cn("flex w-full flex-col p-0 sm:w-full", sizeMap[size])}
        showCloseButton
      >
        <SheetHeader className="border-b px-6 py-5 text-left">
          <SheetTitle className="font-display text-xl font-bold">{title}</SheetTitle>
          {description ? (
            <SheetDescription className="text-left text-muted-foreground">{description}</SheetDescription>
          ) : null}
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer ? <SheetFooter className="border-t px-6 py-4 sm:justify-end">{footer}</SheetFooter> : null}
      </SheetContent>
    </Sheet>
  );
}
