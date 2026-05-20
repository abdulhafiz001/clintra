import type { ReactNode } from "react";
import { EmptyState } from "@/components/shared/EmptyState";

type ResourceListProps<T> = {
  title: string;
  description: string;
  items: T[];
  emptyIcon: ReactNode;
  emptyTitle: string;
  emptyDescription: string;
  renderItem: (item: T) => ReactNode;
};

export function ResourceList<T>({
  title,
  description,
  items,
  emptyIcon,
  emptyTitle,
  emptyDescription,
  renderItem,
}: ResourceListProps<T>) {
  return (
    <section className="grid gap-5">
      <div>
        <p className="text-sm font-bold uppercase tracking-wide text-teal">{title}</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-navy">{description}</h1>
      </div>
      {items.length === 0 ? (
        <EmptyState icon={emptyIcon} title={emptyTitle} description={emptyDescription} />
      ) : (
        <div className="grid gap-4">{items.map(renderItem)}</div>
      )}
    </section>
  );
}
