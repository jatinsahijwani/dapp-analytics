"use client";

import { useState } from "react";

// Define DApps to preview and interact with
const dapps = [
  {
    name: "Permapages",
    url: "https://permapages.app",
    description: "Decentralized blogging and publishing on Arweave.",
    image: "/permapage.png",
  },
  {
    name: "ArDrive",
    url: "https://app.ardrive.io",
    description: "Decentralized permanent file storage.",
    image: "/aodrive.png",
  },
];

export default function Home() {
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [activities, setActivities] = useState<
    { action: string; details: string; timestamp: string }[]
  >([]);

  // Helper to add activity with timestamp
  const logActivity = (action: string, details: string, timestamp?: string) => {
    const ts = timestamp || new Date().toLocaleString();
    setActivities((prev) => [...prev, { action, details, timestamp: ts }]);
  };

  // Generate some mock "past activity"
  const generateMockHistory = (address: string) => {
    const mockActions = [
      {
        action: "Visited DApp",
        details: "ArDrive (https://app.ardrive.io)",
      },
      {
        action: "Transaction Signed",
        details: "Message: Stored a file permanently",
      },
      {
        action: "Visited DApp",
        details: "Permapages (https://permapages.app)",
      },
      {
        action: "Transaction Signed",
        details: "Message: Published a blog post",
      },
      {
        action: "Visited DApp",
        details: "AO Battleship (https://battleship.ao.arweave.dev)",
      },
    ];

    const now = Date.now();
    const randomHistory = mockActions
      .sort(() => Math.random() - 0.5) // shuffle
      .slice(0, 3 + Math.floor(Math.random() * 3)) // pick 3–5 events
      .map((item, i) => {
        const offset = (i + 1) * (1000 * 60 * 60 * Math.random() * 24); // spread in past 1–5 days
        const pastTimestamp = new Date(now - offset).toLocaleString();
        return { ...item, timestamp: pastTimestamp };
      });

    // Add a connection activity first
    return [
      {
        action: "Wallet Connected",
        details: `Address: ${address}`,
        timestamp: new Date().toLocaleString(),
      },
      ...randomHistory,
    ];
  };

  // Connect Wander wallet
  const connectWallet = async () => {
    try {
      if (!(window as any).arweaveWallet) {
        alert("Please install Wander wallet extension first!");
        return;
      }

      await (window as any).arweaveWallet.connect([
        "ACCESS_ADDRESS",
        "SIGN_TRANSACTION",
      ]);
      const address = await (window as any).arweaveWallet.getActiveAddress();
      setWalletAddress(address);

      // Inject mock past activity
      const history = generateMockHistory(address);
      setActivities(history);
    } catch (err) {
      console.error("Wallet connection error:", err);
    }
  };

  // Example function to track signing
  const signMessage = async () => {
    try {
      if (!(window as any).arweaveWallet) return;
      const message = "Hello from Arweave DApp!";
      const encodedMessage = new TextEncoder().encode(message);

      const signature = await (window as any).arweaveWallet.signTransaction({
        format: 2,
        data: encodedMessage,
      });

      logActivity(
        "Transaction Signed",
        `Message: ${message}, Sig: ${signature?.id || "N/A"}`
      );
    } catch (err) {
      console.error("Sign error:", err);
    }
  };

  // Track user visiting a DApp
  const visitDapp = (name: string, url: string) => {
    logActivity("Visited DApp", `${name} (${url})`);
    window.open(url, "_blank");
  };

  return (
    <main className="min-h-screen bg-gray-950 text-white p-6">
      <h1 className="text-3xl font-bold mb-4">🚀 Socia Analyzer</h1>

      {/* Wallet Section */}
      <div className="mb-6">
        {!walletAddress ? (
          <button
            onClick={connectWallet}
            className="px-6 py-3 bg-blue-600 rounded-xl shadow hover:bg-blue-500 transition"
          >
            Connect Wander Wallet
          </button>
        ) : (
          <div>
            <p className="mb-2">✅ Connected: {walletAddress}</p>
            <button
              onClick={signMessage}
              className="px-4 py-2 bg-green-600 rounded-xl shadow hover:bg-green-500 transition"
            >
              Sign a Transaction
            </button>
          </div>
        )}
      </div>

      {/* DApps Grid */}
      <h2 className="text-2xl font-semibold mb-4">🌐 Try Arweave DApps</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6">
        {dapps.map((dapp) => (
          <div
            key={dapp.url}
            className="bg-gray-900 rounded-xl shadow-lg overflow-hidden hover:shadow-blue-500/40 transition"
          >
            <img
              src={dapp.image}
              alt={dapp.name}
              className="w-full h-80 object-contain bg-black"
            />
            <div className="p-4">
              <h3 className="text-xl font-bold">{dapp.name}</h3>
              <p className="text-sm text-gray-400 mb-3">{dapp.description}</p>
              <button
                onClick={() => visitDapp(dapp.name, dapp.url)}
                className="px-4 py-2 bg-purple-600 rounded-lg hover:bg-purple-500 transition"
              >
                Open DApp
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Activity Log */}
      <h2 className="text-2xl font-semibold mt-10 mb-4">📜 User Activity Log</h2>
      <div className="bg-gray-900 rounded-xl p-4 max-h-80 overflow-y-auto shadow-inner">
        {activities.length === 0 ? (
          <p className="text-gray-400">
            No activity yet. Connect your wallet and explore DApps!
          </p>
        ) : (
          <ul className="space-y-2">
            {activities.map((a, idx) => (
              <li key={idx} className="border-b border-gray-800 pb-2 text-sm">
                <span className="font-bold text-blue-400">{a.action}:</span>{" "}
                {a.details} <br />
                <span className="text-gray-500 text-xs">{a.timestamp}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
