// lib/activity.ts
import { gqlRequest } from "./arweaveGql";

export type TxTag = { name: string; value: string };
export type TxNode = {
  id: string;
  owner?: { address?: string } | null;
  recipient?: string | null;
  block?: { timestamp?: number | null; height?: number | null } | null;
  quantity?: { winston?: string } | null;
  fee?: { winston?: string } | null;
  tags?: TxTag[] | null;
};

export type MergedActivity = TxNode & { direction: "IN" | "OUT" };

/**
 * Query both outgoing (owner) and incoming (recipient) transactions in one request,
 * then merge & sort by timestamp descending (latest first).
 */
const MERGED_QUERY = `
query($address: String!, $limit: Int!) {
  outgoing: transactions(owners: [$address], first: $limit, sort: HEIGHT_DESC) {
    edges { node {
      id
      owner { address }
      recipient
      quantity { winston }
      fee { winston }
      block { timestamp height }
      tags { name value }
    } }
  }
  incoming: transactions(recipients: [$address], first: $limit, sort: HEIGHT_DESC) {
    edges { node {
      id
      owner { address }
      recipient
      quantity { winston }
      fee { winston }
      block { timestamp height }
      tags { name value }
    } }
  }
}
`;

export async function getWalletActivityMerged(address: string, limit = 50): Promise<MergedActivity[]> {
  if (!address) return [];
  const data = await gqlRequest<{ outgoing: any; incoming: any }>(MERGED_QUERY, { address, limit });

  const out = (data.outgoing?.edges ?? []).map((e: any) => ({ ...e.node, direction: "OUT" as const }));
  const inc = (data.incoming?.edges ?? []).map((e: any) => ({ ...e.node, direction: "IN" as const }));

  const merged: MergedActivity[] = [...out, ...inc];

  // Normalize timestamp (pending txs might not have block timestamp)
  const timeVal = (n?: number | null) => (typeof n === "number" && n > 0 ? n : 0);

  merged.sort((a, b) => timeVal(b.block?.timestamp) - timeVal(a.block?.timestamp));
  return merged;
}

/** small helper: convert winston -> AR (float) */
export function winstonToAR(winston?: string | null) {
  if (!winston) return 0;
  const n = Number(winston);
  if (!Number.isFinite(n)) return 0;
  return n / 1e12;
}
