// app/api/activity/route.ts
import { NextResponse } from "next/server";
import { getWalletActivityMerged } from "@/lib/activity";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const address = url.searchParams.get("address");
    const limitParam = url.searchParams.get("limit");
    const limit = limitParam ? Math.max(1, Math.min(200, Number(limitParam))) : 100;

    if (!address) return NextResponse.json({ ok: false, error: "Missing 'address' query param" }, { status: 400 });

    const data = await getWalletActivityMerged(address, limit);
    return NextResponse.json({ ok: true, count: data.length, data });
  } catch (err: any) {
    console.error("API /activity error:", err);
    return NextResponse.json({ ok: false, error: String(err?.message || err) }, { status: 500 });
  }
}
