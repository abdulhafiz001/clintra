"use client";

import { useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { useToast } from "@/components/shared/ToastProvider";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { DrawerModal } from "@/components/shared/DrawerModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { formatNaira } from "@/lib/utils";

type Item = {
  _id: string;
  name: string;
  duration: number;
  price: number;
  description?: string;
  isActive?: boolean;
};

export function DoctorServicesManager({ initialItems }: { initialItems: Item[] }) {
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
        toast.error("Enter a valid name and price (NGN).");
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
        toast.error(json.error ?? "Could not save.");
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
      toast.error(json.error ?? "Could not delete.");
      return;
    }
    toast.success("Service removed.");
    setDeleteId(null);
    await refresh();
  }

  return (
    <section className="grid gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-primary text-sm font-semibold tracking-wide uppercase">Services</p>
          <h1 className="font-display text-3xl font-bold">Your offerings</h1>
          <p className="text-muted-foreground mt-1 text-sm">Set duration and price for each service. Prices are in Nigerian Naira.</p>
        </div>
        <Button size="lg" onClick={() => setOpen(true)}>
          <Plus className="size-4" />
          Add service
        </Button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items.length === 0 ? (
          <Card className="border-dashed md:col-span-2">
            <CardHeader>
              <CardTitle>No services yet</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-sm">Add your first service to show on your public booking page.</p>
              <Button className="mt-4" onClick={() => setOpen(true)}>
                Add service
              </Button>
            </CardContent>
          </Card>
        ) : (
          items.map((s) => (
            <Card key={s._id}>
              <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0">
                <CardTitle className="text-lg">{s.name}</CardTitle>
                <Badge variant={s.isActive === false ? "secondary" : "default"}>{s.isActive === false ? "Hidden" : "Live"}</Badge>
              </CardHeader>
              <CardContent className="text-muted-foreground space-y-2 text-sm">
                <p>{s.duration} minutes</p>
                <p className="text-foreground font-semibold">{formatNaira(s.price)}</p>
                {s.description ? <p>{s.description}</p> : null}
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" size="sm" type="button" onClick={() => setDeleteId(s._id)}>
                    <Trash2 className="size-4" />
                    Remove
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
      <DrawerModal
        isOpen={open}
        onClose={() => setOpen(false)}
        title="New service"
        description="Patients will see this on your booking page."
        footer={
          <div className="flex w-full justify-end gap-2">
            <Button variant="outline" type="button" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="svc-form" disabled={saving}>
              {saving ? <Loader2 className="size-4 animate-spin" /> : "Save"}
            </Button>
          </div>
        }
      >
        <form id="svc-form" className="grid gap-4" onSubmit={handleCreate}>
          <div className="grid gap-2">
            <Label htmlFor="svc-name">Name</Label>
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
              rows={3}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
          </div>
          <div className="flex items-center gap-2">
            <Switch id="svc-active" checked={form.isActive} onCheckedChange={(v) => setForm((f) => ({ ...f, isActive: v }))} />
            <Label htmlFor="svc-active">Visible on public page</Label>
          </div>
        </form>
      </DrawerModal>
      <ConfirmDialog
        isOpen={Boolean(deleteId)}
        title="Remove service?"
        description="This removes the service from your catalog. Existing appointments are unchanged."
        confirmLabel="Remove"
        variant="destructive"
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteId && handleDelete(deleteId)}
      />
    </section>
  );
}
