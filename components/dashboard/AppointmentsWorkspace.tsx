"use client";

import { useState } from "react";
import type { DataTableColumn } from "@/components/shared/DataTable";
import { AiSlotSuggestions } from "@/components/dashboard/AiSlotSuggestions";
import { ResourceManager, type FieldConfig } from "@/components/dashboard/ResourceManager";

type Row = Record<string, string | number | boolean | null | undefined>;
type DoctorOption = { id: string; label: string; duration: number };

type Props = {
  title: string;
  description: string;
  endpoint: string;
  createLabel: string;
  rows: Row[];
  columns: DataTableColumn<Row>[];
  fields: FieldConfig[];
  doctors: DoctorOption[];
};

export function AppointmentsWorkspace(props: Props) {
  const [prefill, setPrefill] = useState<Record<string, string>>({});

  return (
    <div className="grid gap-6">
      <AiSlotSuggestions doctors={props.doctors} onPick={setPrefill} />
      <ResourceManager {...props} initialValues={prefill} />
    </div>
  );
}
