import { NextResponse } from "next/server";
import { analyzeWallet } from "@/lib/aoClient";

export async function POST(req: Request) {
  try {
    const { walletAddress, dappName } = await req.json();
    const analysis = await analyzeWallet(walletAddress, dappName);

    return NextResponse.json({ analysis });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
