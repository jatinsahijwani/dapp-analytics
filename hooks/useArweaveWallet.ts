// hooks/useArweaveWallet.ts
import { useCallback, useEffect, useState } from "react";

declare global {
  interface Window {
    arweaveWallet?: {
      connect: (permissions: string[]) => Promise<void>;
      disconnect?: () => Promise<void>;
      getActiveAddress: () => Promise<string>;
    };
  }
}

export function useArweaveWallet() {
  const [address, setAddress] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(typeof window !== "undefined" && !!window.arweaveWallet);
    // attempt to get active address if wallet already connected
    (async () => {
      try {
        if (window?.arweaveWallet?.getActiveAddress) {
          const a = await window.arweaveWallet.getActiveAddress();
          if (a) setAddress(a);
        }
      } catch {
        // ignore
      }
    })();
  }, []);

  const connectWallet = useCallback(async () => {
    if (!window.arweaveWallet) throw new Error("ArConnect not installed");
    await window.arweaveWallet.connect(["ACCESS_ADDRESS", "SIGN_TRANSACTION"]);
    const a = await window.arweaveWallet.getActiveAddress();
    setAddress(a);
    // broadcast address to page listeners
    window.dispatchEvent(new CustomEvent("arweave:address", { detail: { address: a } }));
    return a;
  }, []);

  const disconnectWallet = useCallback(async () => {
    try {
      await window.arweaveWallet?.disconnect?.();
    } catch {
      // ignore if not supported
    }
    setAddress(null);
    window.dispatchEvent(new CustomEvent("arweave:address", { detail: { address: null } }));
  }, []);

  return { address, ready, connectWallet, disconnectWallet };
}
