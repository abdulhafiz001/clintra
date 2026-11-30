"use client";

import { useState } from "react";
import { Clock, Loader2, Plus, Sparkles, Trash2 } from "lucide-react";
import { useToast } from "@/components/shared/ToastProvider";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { DrawerModal } from "@/components/shared/DrawerModal";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { formatNaira, cn } from "@/lib/utils";

type Item = {
  _id: string;
  name: string;
  duration: number;
  price: number;
  description?: string;
  isActive?: boolean;
};

export function DoctorServicesManager({
  initialItems,
  audience = "doctor",
}: {
  initialItems: Item[];
  audience?: "doctor" | "clinic";
}) {
  const toast = useToast();
  const [items, setItems] = useState(initialItems);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    duration: "30",
    price: "",
    description: "",
    isActive: true,
  });

  async function refresh() {
    const res = await fetch("/api/service-items");
    const json = (await res.json()) as { data?: Item[] };
    if (json.data) setItems(json.data);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const priceKobo = Math.round(Number(form.price) * 100);
      if (!form.name.trim() || Number.isNaN(priceKobo) || priceKobo < 0) {
        toast.error("Enter a valid name and price.");
        return;
      }
      const res = await fetch("/api/service-items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          duration: Number(form.duration) || 30,
          price: priceKobo,
          description: form.description,
          isActive: form.isActive,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Could not save this service.");
        return;
      }
      toast.success("Service added.");
      setOpen(false);
      setForm({ name: "", duration: "30", price: "", description: "", isActive: true });
      await refresh();
    } catch {
      toast.error("Network error.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/service-items/${id}`, { method: "DELETE" });
    const json = await res.json();
    if (!res.ok) {
      toast.error(json.error ?? "Could not remove this service.");
      return;
    }
    toast.success("Service removed.");
    setDeleteId(null);
    await refresh();
  }

  return (
    <section className="grid gap-6 animate-[slideIn_0.3s_ease-out]">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="inline-flex rounded-full bg-[#00c9a7]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#00a893]">
            Services
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900">
            Your service catalog
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Set what patients can book, how long each visit takes, and what it costs.
          </p>
        </div>
        <Button
          onClick={() => setOpen(true)}
          className="h-11 rounded-xl bg-[#00c9a7] px-5 text-xs font-bold text-[#1a2b5f] hover:bg-[#00b395]"
        >
          <Plus className="size-4" />
          Add service
        </Button>
      </div>

      {items.length === 0 ? (
        <Card className="rounded-3xl border-dashed border-slate-200 bg-slate-50/40 shadow-none">
          <CardContent className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <Sparkles className="size-12 text-[#1a6fd4]" />
            <h2 className="mt-4 font-display text-xl font-bold text-slate-900">No services yet</h2>
            <p className="mt-2 max-w-md text-sm text-slate-500">
              Add your first service so patients can choose the right visit type on your booking page.
            </p>
            <Button
              className="mt-6 h-11 rounded-xl bg-[#00c9a7] text-xs font-bold text-[#1a2b5f] hover:bg-[#00b395]"
              onClick={() => setOpen(true)}
            >
              Create first service
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((s) => (
            <Card
              key={s._id}
              className="group overflow-hidden rounded-2xl border-slate-100 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#00c9a7]/25 hover:shadow-md"
            >
              <div className="border-b border-slate-100 bg-slate-50/50 px-5 py-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900">{s.name}</h3>
                    <p className="mt-1 text-2xl font-extrabold text-[#1a6fd4]">{formatNaira(s.price)}</p>
                  </div>
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide",
                      s.isActive === false
                        ? "bg-slate-100 text-slate-500"
                        : "bg-[#00c9a7]/10 text-[#00a893]",
                    )}
                  >
                    {s.isActive === false ? "Hidden" : "Live"}
                  </span>
                </div>
              </div>
              <CardContent className="space-y-3 p-5 text-sm">
                <div className="inline-flex items-center gap-2 rounded-xl bg-[#e8f2ff] px-3 py-2 text-xs font-bold text-[#1a6fd4]">
                  <Clock className="size-3.5" />
                  {s.duration} minutes
                </div>
                {s.description ? <p className="text-slate-500 leading-relaxed">{s.description}</p> : null}
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  onClick={() => setDeleteId(s._id)}
                  className="mt-2 rounded-xl border-slate-200 text-xs font-bold hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="size-4" />
                  Remove
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <DrawerModal
        isOpen={open}
        onClose={() => setOpen(false)}
        size="xl"
        title="New service"
        description="Patients will see this on your public booking page."
        footer={
          <div className="flex w-full justify-end gap-2">
            <Button variant="outline" type="button" onClick={() => setOpen(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button type="submit" form="svc-form" disabled={saving} className="rounded-xl bg-[#00c9a7] text-[#1a2b5f] hover:bg-[#00b395]">
              {saving ? <Loader2 className="size-4 animate-spin" /> : "Save service"}
            </Button>
          </div>
        }
      >
        <form id="svc-form" className="grid gap-4" onSubmit={handleCreate}>
          <div className="grid gap-2">
            <Label htmlFor="svc-name">Service name</Label>
            <Input
              id="svc-name"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              required
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="svc-dur">Duration (minutes)</Label>
              <Input
                id="svc-dur"
                type="number"
                min={5}
                value={form.duration}
                onChange={(e) => setForm((f) => ({ ...f, duration: e.target.value }))}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="svc-price">Price (NGN)</Label>
              <Input
                id="svc-price"
                type="number"
                min={0}
                step="1"
                placeholder="e.g. 15000"
                value={form.price}
                onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                required
              />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="svc-desc">Description</Label>
            <Textarea
              id="svc-desc"
              rows={5}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
            <Switch id="svc-active" checked={form.isActive} onCheckedChange={(v) => setForm((f) => ({ ...f, isActive: v }))} />
            <Label htmlFor="svc-active" className="text-sm font-semibold text-slate-600">
              Show on public booking page
            </Label>
          </div>
        </form>
      </DrawerModal>

      <ConfirmDialog
        isOpen={Boolean(deleteId)}
        title="Remove service?"
        description="This removes the service from your catalog. Existing appointments stay unchanged."
        confirmLabel="Remove"
        variant="destructive"
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteId && handleDelete(deleteId)}
      />
    </section>
  );
}
