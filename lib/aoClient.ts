// lib/aoClient.ts
import { createDataItemSigner, message, result } from "@permaweb/ao-sdk";

const processId = "rsQRlQcuj8MndJZD0w99Vocbkx3I79uifI9q4biU0gg";

export async function analyzeWallet(walletAddress: string, dappName: string) {
  // Send a message to your AO Lua process
  const msg = await message({
    process: processId,
    tags: [
      { name: "Action", value: "AnalyzeInteraction" },
      { name: "WalletAddress", value: walletAddress },
      { name: "DAppName", value: dappName },
    ],
    signer: createDataItemSigner(window.arweaveWallet),
  });

  // Get the result from the AO process
  const res = await result({
    process: processId,
    message: msg,
  });

  return res.messages?.[0]?.Data || "No data received";
}