"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAccount } from "wagmi";

// import your three components
import CounterPage from "./click/page"; 
import CounterLogs from "./logs/page"; 
import GlobalLogsPage from "./global/page";
import { WalletDropdownDisconnect } from "@coinbase/onchainkit/wallet";

export default function CounterMain() {
  const [activeTab, setActiveTab] = useState("counter");
  const { isConnected } = useAccount();
  const router = useRouter();

  useEffect(() => {
    if (!isConnected) {
      router.push("/");
    }
  }, [isConnected, router]);

  const tabs = [
    { name: "Counter", key: "counter" },
    { name: "Logs", key: "logs" },
    { name: "Global Logs", key: "global" }, 
  ];

  return (
    <div className="min-h-screen bg-white text-blue-900">
      <div className="max-w-3xl mx-auto p-6">
        <h1 className="text-3xl font-bold text-center text-blue-700 mb-8">
          Wallet Counter
        </h1>

        {/* tab buttons */}
        <div className="flex justify-center mb-8 space-x-4">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-6 py-2 rounded-lg transition ${
                activeTab === tab.key
                  ? "bg-blue-600 text-white"
                  : "bg-blue-100 hover:bg-blue-200"
              }`}
            >
              {tab.name}
            </button>
          ))}
          <WalletDropdownDisconnect />
        </div>

        <div>
          {activeTab === "counter" && <CounterPage />}
          {activeTab === "logs" && <CounterLogs />}
          {activeTab === "global" && <GlobalLogsPage />} 
        </div>
      </div>
    </div>
  );
}
