"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, Check, CheckCheck, Loader2, Trash2 } from "lucide-react";
import { useToast } from "@/components/shared/ToastProvider";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

type NotificationItem = {
  _id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt?: string;
  link?: string;
};

function timeAgo(date?: string) {
  if (!date) return "";
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function NotificationBellMenu({ unreadCount: initialUnread }: { unreadCount: number }) {
  const router = useRouter();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unread, setUnread] = useState(initialUnread);

  function loadUnread() {
    setLoading(true);
    void fetch("/api/notifications?filter=unread")
      .then((res) => res.json())
      .then((json: { data?: NotificationItem[] }) => {
        if (json.data) {
          setItems(
            json.data.slice(0, 6).map((n) => ({
              ...n,
              _id: String(n._id),
            })),
          );
          setUnread(json.data.length);
        }
      })
      .finally(() => setLoading(false));
  }

  async function markAllRead() {
    const res = await fetch("/api/notifications", { method: "POST" });
    if (!res.ok) {
      toast.error("Could not update notifications.");
      return;
    }
    setItems((current) => current.map((n) => ({ ...n, isRead: true })));
    setUnread(0);
    router.refresh();
  }

  async function patchItem(item: NotificationItem) {
    const res = await fetch(`/api/notifications/${item._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isRead: true }),
    });
    if (!res.ok) return;
    setItems((current) => current.filter((n) => n._id !== item._id));
    setUnread((current) => Math.max(0, current - 1));
    router.refresh();
    if (item.link) router.push(item.link);
  }

  async function deleteItem(item: NotificationItem) {
    const res = await fetch(`/api/notifications/${item._id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Could not delete notification.");
      return;
    }
    setItems((current) => current.filter((n) => n._id !== item._id));
    setUnread((current) => Math.max(0, current - (item.isRead ? 0 : 1)));
    router.refresh();
  }

  return (
    <DropdownMenu onOpenChange={(nextOpen) => { if (nextOpen) loadUnread(); }}>
      <DropdownMenuTrigger
        className={cn(
          buttonVariants({ variant: "ghost", size: "icon" }),
          "relative size-10 rounded-xl text-slate-600 hover:bg-[#1a6fd4]/10 hover:text-[#1a6fd4]",
        )}
        aria-label="Notifications"
      >
        <Bell className="size-5" />
        {unread > 0 ? (
          <span className="absolute top-1.5 right-1.5 flex size-4 min-w-4 items-center justify-center rounded-full bg-[#1a6fd4] px-0.5 text-[9px] font-bold text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        ) : null}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 rounded-2xl p-0">
        <DropdownMenuGroup className="p-0">
          <DropdownMenuLabel className="flex items-center justify-between border-b border-slate-100 px-4 py-3 font-normal">
            <div>
              <p className="text-sm font-bold text-slate-900">Notifications</p>
              <p className="text-xs text-slate-500">{unread > 0 ? `${unread} unread` : "You're all caught up"}</p>
            </div>
            {unread > 0 ? (
              <Button type="button" variant="ghost" size="sm" onClick={markAllRead} className="h-8 rounded-lg text-[11px] font-bold text-[#1a6fd4]">
                <CheckCheck className="size-3.5" />
                Mark read
              </Button>
            ) : null}
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <div className="max-h-80 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-10 text-slate-400">
              <Loader2 className="size-5 animate-spin" />
            </div>
          ) : items.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-slate-400">No unread notifications.</p>
          ) : (
            items.map((item) => (
              <DropdownMenuItem key={item._id} className="cursor-default rounded-none px-0 py-0 focus:bg-transparent">
                <div className="w-full border-b border-slate-50 px-4 py-3 transition-colors hover:bg-slate-50/80">
                  <div className="flex items-start gap-2">
                    <span className="mt-1.5 size-2 shrink-0 rounded-full bg-[#1a6fd4]" />
                    <div className="min-w-0 flex-1">
                      {item.link ? (
                        <Link
                          href={item.link}
                          onClick={(event) => {
                            event.preventDefault();
                            void patchItem(item);
                          }}
                          className="truncate text-sm font-bold text-slate-900 hover:text-[#1a6fd4]"
                        >
                          {item.title}
                        </Link>
                      ) : (
                        <p className="truncate text-sm font-bold text-slate-900">{item.title}</p>
                      )}
                      <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-slate-500">{item.message}</p>
                      <p className="mt-1 text-[10px] font-semibold text-slate-400">{timeAgo(item.createdAt)}</p>
                      <div className="mt-2 flex gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="xs"
                          onClick={() => patchItem(item)}
                          className="h-6 px-1.5 text-[10px] font-bold text-[#1a6fd4]"
                        >
                          <Check className="size-3" />
                          Read
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="xs"
                          onClick={() => deleteItem(item)}
                          className="h-6 px-1.5 text-[10px] font-bold text-slate-500"
                        >
                          <Trash2 className="size-3" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </DropdownMenuItem>
            ))
          )}
        </div>
        <DropdownMenuSeparator className="m-0" />
        <DropdownMenuGroup className="p-2">
          <DropdownMenuItem render={<Link href="/dashboard/notifications" />} className="justify-center rounded-xl text-xs font-bold text-[#1a6fd4]">
            View all notifications
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
