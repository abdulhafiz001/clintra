"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, Check, CheckCheck, Loader2, Trash2 } from "lucide-react";
import { useToast } from "@/components/shared/ToastProvider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type NotificationItem = {
  _id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt?: string;
  type?: string;
  link?: string;
};

type Filter = "all" | "unread" | "read";

function formatWhen(date?: string) {
  if (!date) return "";
  return new Date(date).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function NotificationsPanel({ initialItems }: { initialItems: NotificationItem[] }) {
  const toast = useToast();
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [activeFilter, setActiveFilter] = useState<Filter>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [marking, setMarking] = useState(false);
  const unread = items.filter((n) => !n.isRead).length;

  async function changeFilter(next: Filter) {
    setActiveFilter(next);
    try {
      const res = await fetch(`/api/notifications?filter=${next}`);
      if (!res.ok) throw new Error("Unable to load notifications.");
      const json: { data?: NotificationItem[] } = await res.json();
      setItems(json.data ?? []);
    } catch {
      toast.error("Could not load that filter.");
    }
  }

  async function patchItem(id: string, patch: { isRead?: boolean }) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/notifications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) throw new Error("Unable to update notification.");
      setItems((current) =>
        current
          .map((item) => (item._id === id ? { ...item, ...patch } : item))
          .filter((item) => (activeFilter === "unread" ? !item.isRead : activeFilter === "read" ? item.isRead : true)),
      );
      router.refresh();
    } catch {
      toast.error("Could not update that notification.");
    } finally {
      setBusyId(null);
    }
  }

  async function deleteItem(id: string) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/notifications/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Unable to delete notification.");
      setItems((current) => current.filter((item) => item._id !== id));
      router.refresh();
      toast.success("Notification removed.");
    } catch {
      toast.error("Could not delete that notification.");
    } finally {
      setBusyId(null);
    }
  }

  async function markAllRead() {
    setMarking(true);
    try {
      const res = await fetch("/api/notifications", { method: "POST" });
      if (!res.ok) {
        toast.error("Could not update notifications.");
        return;
      }
      setItems((current) => current.map((n) => ({ ...n, isRead: true })));
      router.refresh();
      toast.success("All caught up.");
    } catch {
      toast.error("Network error.");
    } finally {
      setMarking(false);
    }
  }

  return (
    <section className="grid gap-6 animate-[slideIn_0.3s_ease-out]">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="inline-flex rounded-full bg-[#1a6fd4]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#1a6fd4]">
            Notifications
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900">
            Your updates
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Bookings, confirmations, and important messages from your workspace.
          </p>
        </div>
        {unread > 0 ? (
          <Button
            variant="outline"
            onClick={markAllRead}
            disabled={marking}
            className="h-11 rounded-xl border-slate-200 text-xs font-bold hover:border-[#1a6fd4]/30 hover:bg-[#1a6fd4]/5"
          >
            {marking ? <Loader2 className="size-4 animate-spin" /> : <CheckCheck className="size-4" />}
            Mark all as read
          </Button>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2">
        {(["all", "unread", "read"] as Filter[]).map((filter) => (
          <Button
            key={filter}
            type="button"
            variant={activeFilter === filter ? "default" : "outline"}
            size="sm"
            onClick={() => changeFilter(filter)}
            className="rounded-full text-xs font-bold capitalize"
          >
            {filter}
          </Button>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-slate-50/40 py-20 text-center">
          <Bell className="size-12 text-[#1a6fd4]" />
          <p className="mt-4 font-display text-lg font-bold text-slate-800">Nothing here yet</p>
          <p className="mt-2 max-w-sm text-sm text-slate-500">
            When something needs your attention, it will show up here.
          </p>
        </div>
      ) : (
        <div className="grid gap-3">
          {items.map((item) => (
            <article
              key={item._id}
              className={cn(
                "rounded-2xl border bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md",
                item.isRead ? "border-slate-100" : "border-[#1a6fd4]/25 bg-[#1a6fd4]/5",
              )}
            >
              <div className="flex items-start gap-3">
                <div
                  className={cn(
                    "mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl",
                    item.isRead ? "bg-slate-100 text-slate-400" : "bg-[#1a6fd4]/15 text-[#1a6fd4]",
                  )}
                >
                  <Bell className="size-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    {item.link ? (
                      <Link href={item.link} onClick={() => !item.isRead && void patchItem(item._id, { isRead: true })} className="font-display text-base font-bold text-slate-900 hover:text-[#1a6fd4]">
                        {item.title}
                      </Link>
                    ) : (
                      <h2 className="font-display text-base font-bold text-slate-900">{item.title}</h2>
                    )}
                    <time className="text-[11px] font-semibold text-slate-400">{formatWhen(item.createdAt)}</time>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{item.message}</p>
                  <div className="mt-3 flex gap-2">
                    {!item.isRead ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        disabled={busyId === item._id}
                        onClick={() => patchItem(item._id, { isRead: true })}
                        className="text-[11px] font-bold text-[#1a6fd4]"
                      >
                        <Check className="size-3.5" />
                        Mark read
                      </Button>
                    ) : null}
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      disabled={busyId === item._id}
                      onClick={() => deleteItem(item._id)}
                      className="text-[11px] font-bold text-slate-500"
                    >
                      <Trash2 className="size-3.5" />
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
