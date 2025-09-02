// app/activity/page.tsx
"use client";

import { useEffect, useState } from "react";
import WalletConnect from "@/components/wallet-connect";
import ActivityFeed from "@/components/ActivityFeed";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import type { MergedActivity } from "@/lib/activity";

export default function ActivityPage() {
  const [address, setAddress] = useState<string | null>(null);
  const [items, setItems] = useState<MergedActivity[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const onAddr = (e: any) => {
      const a = e?.detail?.address ?? null;
      setAddress(a);
    };
    window.addEventListener("arweave:address", onAddr as any);
    return () => window.removeEventListener("arweave:address", onAddr as any);
  }, []);

  useEffect(() => {
    if (!address) return;
    const controller = new AbortController();
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/activity?address=${encodeURIComponent(address)}&limit=200`, { signal: controller.signal });
        const json = await res.json();
        if (json.ok) setItems(json.data ?? []);
        else setItems([]);
      } catch (e) {
        console.error("Failed to load activity", e);
        setItems([]);
      } finally {
        setLoading(false);
      }
    };
    load();
    // poll every 30s to pick up new txs
    const id = setInterval(load, 30000);
    return () => { controller.abort(); clearInterval(id); };
  }, [address]);

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Connect Wallet</CardTitle>
        </CardHeader>
        <CardContent>
          <WalletConnect />
        </CardContent>
      </Card>

      {address && (
        <Card>
          <CardHeader>
            <CardTitle>Activity Feed</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? <p>Loading...</p> : <ActivityFeed items={items} />}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
