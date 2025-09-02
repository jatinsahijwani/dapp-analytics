// components/ActivityFeed.tsx
"use client";

import type { MergedActivity } from "@/lib/activity";
import { winstonToAR } from "@/lib/activity";
import { Badge } from "@/components/ui/badge";

export default function ActivityFeed({ items }: { items: MergedActivity[] }) {
  if (!items || items.length === 0) return <p className="text-sm text-muted-foreground">No activity found.</p>;

  return (
    <ul className="space-y-3">
      {items.map((n) => {
        const ts = n.block?.timestamp ? new Date(n.block.timestamp * 1000).toLocaleString() : "Pending";
        const amount = winstonToAR(n.quantity?.winston);
        const appName = n.tags?.find(t => t.name === "App-Name" || t.name === "app-name")?.value ?? "—";
        return (
          <li key={n.id} className="p-3 border rounded-lg bg-card">
            <div className="flex justify-between items-start">
              <div>
                <div className="text-xs text-muted-foreground">{ts}</div>
                <div className="mt-1 font-mono text-sm break-all">{n.id}</div>
                <div className="mt-2 text-sm">
                  <span className="mr-3">From: {n.owner?.address ?? "—"}</span>
                  <span>To: {n.recipient ?? "—"}</span>
                </div>
                <div className="mt-1 text-sm">Amount: {amount} AR</div>
                <div className="mt-1 text-xs text-muted-foreground">App: {appName}</div>
              </div>

              <Badge variant={n.direction === "OUT" ? "destructive" : "secondary"}>
                {n.direction}
              </Badge>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
