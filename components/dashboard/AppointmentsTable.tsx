"use client";

import { useMemo, useState } from "react";
import { format } from "date-fns";
import { MoreHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/shared/ToastProvider";

type Appt = {
  _id: string;
  patientName: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  status: string;
  type?: string;
};

const statuses = ["all", "pending", "confirmed", "completed", "cancelled", "no_show"] as const;

const badgeFor = (s: string) => {
  switch (s) {
    case "confirmed":
      return "default";
    case "pending":
      return "secondary";
    case "completed":
      return "outline";
    case "cancelled":
    case "no_show":
      return "destructive";
    default:
      return "secondary";
  }
};

export function AppointmentsTable({ initial }: { initial: Appt[] }) {
  const toast = useToast();
  const [rows, setRows] = useState(initial);
  const [tab, setTab] = useState<string>("all");
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    let list = rows;
    if (tab !== "all") list = list.filter((a) => a.status === tab);
    if (q.trim()) {
      const l = q.toLowerCase();
      list = list.filter((a) => a.patientName.toLowerCase().includes(l));
    }
    return list;
  }, [rows, tab, q]);

  async function patchStatus(id: string, status: Appt["status"]) {
    const res = await fetch(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const json = await res.json();
    if (!res.ok) {
      toast.error(json.error ?? "Update failed");
      return;
    }
    toast.success("Appointment updated.");
    setRows((prev) => prev.map((r) => (r._id === id ? { ...r, status } : r)));
  }

  return (
    <div className="grid gap-6">
      <div>
        <p className="text-primary text-sm font-semibold tracking-wide uppercase">Appointments</p>
        <h1 className="font-display text-3xl font-bold">Bookings</h1>
      </div>
      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-lg">All appointments</CardTitle>
          <input
            className="border-input bg-background h-9 w-full max-w-xs rounded-md border px-3 text-sm"
            placeholder="Search patient…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </CardHeader>
        <CardContent>
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="mb-4 flex flex-wrap gap-1">
              {statuses.map((s) => (
                <TabsTrigger key={s} value={s} className="capitalize">
                  {s === "all" ? "All" : s.replace("_", " ")}
                </TabsTrigger>
              ))}
            </TabsList>
            {statuses.map((s) => (
              <TabsContent key={s} value={s} className="mt-0">
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Patient</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Time</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="w-[60px]" />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filtered.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-muted-foreground py-10 text-center text-sm">
                            No appointments in this view.
                          </TableCell>
                        </TableRow>
                      ) : (
                        filtered.map((a) => (
                          <TableRow key={a._id}>
                            <TableCell className="font-medium">{a.patientName}</TableCell>
                            <TableCell>{format(new Date(a.appointmentDate), "MMM d, yyyy")}</TableCell>
                            <TableCell>
                              {a.startTime} – {a.endTime}
                            </TableCell>
                            <TableCell>
                              <Badge variant={badgeFor(a.status) as "default" | "secondary" | "destructive" | "outline"} className="capitalize">
                                {a.status.replace("_", " ")}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <DropdownMenu>
                                <DropdownMenuTrigger className="inline-flex">
                                  <Button variant="ghost" size="icon-sm" aria-label="Actions">
                                    <MoreHorizontal className="size-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem onClick={() => patchStatus(a._id, "confirmed")}>Confirm</DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => patchStatus(a._id, "completed")}>Complete</DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => patchStatus(a._id, "no_show")}>No show</DropdownMenuItem>
                                  <DropdownMenuItem variant="destructive" onClick={() => patchStatus(a._id, "cancelled")}>
                                    Cancel
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
