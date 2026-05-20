import { History } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getApiScope } from "@/lib/auth/api";
import { getSessionOrRedirect } from "@/lib/auth/scope";
import { connectToDatabase } from "@/lib/db/connect";
import { ActivityLog } from "@/models/ActivityLog";

export default async function ActivityPage() {
  await getSessionOrRedirect();
  const scope = await getApiScope();
  await connectToDatabase();

  let items: Array<{
    _id: unknown;
    action: string;
    summary?: string;
    createdAt?: Date;
  }> = [];

  if (scope?.role === "super_admin") {
    items = await ActivityLog.find({}).sort({ createdAt: -1 }).limit(200).lean();
  } else if (scope?.clinicId) {
    items = await ActivityLog.find({ clinicId: scope.clinicId }).sort({ createdAt: -1 }).limit(100).lean();
  } else if (scope?.doctorId) {
    items = await ActivityLog.find({ doctorId: scope.doctorId }).sort({ createdAt: -1 }).limit(100).lean();
  }

  return (
    <div className="grid gap-6">
      <div>
        <p className="text-primary text-sm font-semibold tracking-wide uppercase">Workspace</p>
        <h1 className="font-display mt-2 flex items-center gap-2 text-3xl font-bold text-navy">
          <History className="size-8 text-teal" aria-hidden />
          Activity
        </h1>
        <p className="text-muted mt-2 max-w-2xl text-sm leading-relaxed">
          Recent actions for your organization. Used for audits and quick context.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Timeline</CardTitle>
          <CardDescription>Newest first. Retention is limited to the latest entries.</CardDescription>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <p className="text-muted-foreground py-8 text-center text-sm">No activity recorded yet.</p>
          ) : (
            <ul className="divide-border grid gap-0 divide-y">
              {items.map((row) => (
                <li key={String(row._id)} className="flex flex-col gap-1 py-4 first:pt-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-medium text-navy">{row.summary || row.action}</span>
                    <time className="text-muted-foreground text-xs tabular-nums" dateTime={row.createdAt?.toISOString()}>
                      {row.createdAt
                        ? new Date(row.createdAt).toLocaleString("en-NG", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })
                        : ""}
                    </time>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
