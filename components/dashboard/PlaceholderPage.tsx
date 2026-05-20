import type { ReactNode } from "react";

export function PlaceholderPage({
  eyebrow,
  title,
  description,
  icon,
}: {
  eyebrow: string;
  title: string;
  description: string;
  icon?: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-border bg-white p-8 shadow-card">
      <div className="text-teal">{icon}</div>
      <p className="mt-4 text-sm font-bold uppercase tracking-wide text-teal">{eyebrow}</p>
      <h1 className="mt-2 font-display text-3xl font-bold text-navy">{title}</h1>
      <p className="mt-3 max-w-2xl text-muted">{description}</p>
    </section>
  );
}
