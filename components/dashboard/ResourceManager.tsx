"use client";

import { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { DataTable, type DataTableColumn } from "@/components/shared/DataTable";
import { DrawerModal } from "@/components/shared/DrawerModal";
import { EmptyState } from "@/components/shared/EmptyState";
import { useToast } from "@/components/shared/ToastProvider";
import { Button } from "@/components/ui/button";
import { MEDICAL_SPECIALTIES } from "@/lib/constants";

export type FieldConfig = {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "number" | "date" | "time" | "textarea" | "select";
  options?: readonly string[];
  required?: boolean;
};

type ResourceManagerProps = {
  title: string;
  description: string;
  endpoint: string;
  rows: Record<string, string | number | boolean | null | undefined>[];
  columns: DataTableColumn<Record<string, string | number | boolean | null | undefined>>[];
  fields: FieldConfig[];
  createLabel: string;
  initialValues?: Record<string, string>;
};

const inputClass =
  "rounded-lg border border-border bg-white px-4 py-3 text-sm outline-none transition focus:border-teal";

export function ResourceManager({
  title,
  description,
  endpoint,
  rows,
  columns,
  fields,
  createLabel,
  initialValues = {},
}: ResourceManagerProps) {
  const toast = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localRows, setLocalRows] = useState(rows);
  const normalizedRows = useMemo(() => localRows.map((row) => ({ ...row, id: String(row.id ?? row._id ?? "") })), [localRows]);
  const formKey = JSON.stringify(initialValues);

  async function submit(formData: FormData) {
    setIsSubmitting(true);
    const payload = Object.fromEntries(formData.entries());

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as {
        success: boolean;
        error?: string;
        message?: string;
        data?: Record<string, string | number | boolean | null | undefined>;
      };

      if (!response.ok || !result.success) {
        toast.error(result.error ?? "Unable to save record.");
        return;
      }

      if (result.data) {
        setLocalRows((current) => [result.data ?? {}, ...current]);
      }

      toast.success(result.message ?? "Saved.");
      setIsOpen(false);
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="grid gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-teal">Workspace</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-navy">{title}</h1>
          <p className="mt-2 max-w-2xl text-muted">{description}</p>
        </div>
        <Button type="button" onClick={() => setIsOpen(true)}>
          <Plus className="size-4" />
          {createLabel}
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={normalizedRows}
        emptyState={
          <EmptyState
            icon={<Search className="size-6" />}
            title={`No ${title.toLowerCase()} yet`}
            description="Create your first record to get started."
          />
        }
        searchPlaceholder={`Search ${title.toLowerCase()}`}
      />

      <DrawerModal
        footer={
          <Button className="w-full" disabled={isSubmitting} form="resource-form" type="submit">
            {isSubmitting ? "Saving..." : createLabel}
          </Button>
        }
        isOpen={isOpen}
        title={createLabel}
        description={description}
        onClose={() => setIsOpen(false)}
      >
        <form action={submit} className="grid gap-4" id="resource-form" key={formKey}>
          {fields.map((field) => (
            <label key={field.name} className="grid gap-2 text-sm font-medium text-navy">
              {field.label}
              {field.type === "textarea" ? (
                <textarea className={`${inputClass} min-h-24`} name={field.name} required={field.required} defaultValue={initialValues[field.name]} />
              ) : field.type === "select" ? (
                <select className={inputClass} name={field.name} required={field.required} defaultValue={initialValues[field.name] ?? (field.options ?? MEDICAL_SPECIALTIES)[0]}>
                  {(field.options ?? MEDICAL_SPECIALTIES).map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              ) : (
                <input className={inputClass} name={field.name} required={field.required} type={field.type ?? "text"} defaultValue={initialValues[field.name]} />
              )}
            </label>
          ))}
        </form>
      </DrawerModal>
    </section>
  );
}
