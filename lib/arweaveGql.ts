// lib/arweaveGql.ts
export const ARWEAVE_GRAPHQL_ENDPOINT = "https://arweave.net/graphql";

/**
 * Minimal GraphQL POST helper for Arweave.
 * Runs on server (Route Handler) or client if needed.
 */
export async function gqlRequest<T = any>(query: string, variables: Record<string, any> = {}) {
  const res = await fetch(ARWEAVE_GRAPHQL_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
    // For server-side route handler, Next.js will execute fetch on the server.
    // For client calls, you may want to add { cache: "no-store" } if you need fresh data.
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`GraphQL network error ${res.status}: ${text || res.statusText}`);
  }

  const json = await res.json().catch(() => ({}));
  if (json.errors) throw new Error(`GraphQL errors: ${JSON.stringify(json.errors)}`);
  return json.data as T;
}
