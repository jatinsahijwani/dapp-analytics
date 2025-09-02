// components/WalletConnect.tsx
"use client";

import { Button } from "@/components/ui/button";
import { useArweaveWallet } from "@/hooks/useArweaveWallet";
import { useEffect } from "react";

export default function WalletConnect({ showAddress = true }: { showAddress?: boolean }) {
  const { address, ready, connectWallet, disconnectWallet } = useArweaveWallet();

  useEffect(() => {
    // keep address state in sync with external events (if user connects via extension UI)
    const handler = async (e: any) => {
      const a = e?.detail?.address ?? null;
      if (a === null) return;
      // noop here; useArweaveWallet already tries to read active address on mount
    };
    window.addEventListener("arweave:address", handler as any);
    return () => window.removeEventListener("arweave:address", handler as any);
  }, []);

  if (!ready) {
    return <Button disabled>Install ArConnect</Button>;
  }

  if (address) {
    return (
      <div className="flex items-center gap-3">
        {showAddress && <div className="font-mono text-sm">{address.slice(0, 6)}…{address.slice(-6)}</div>}
        <Button variant="destructive" onClick={disconnectWallet}>Disconnect</Button>
      </div>
    );
  }

  return (
    <Button onClick={async () => { try { await connectWallet(); } catch (e) { alert(String(e)); } }}>
      Connect Arweave Wallet
    </Button>
  );
}
