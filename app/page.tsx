/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import {
  ConnectWallet,
  Wallet,
  WalletDropdown,
} from "@coinbase/onchainkit/wallet";
import { Avatar, Name, Address, EthBalance, Identity } from "@coinbase/onchainkit/identity";
import { useAccount } from "wagmi";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const { address, isConnected } = useAccount();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const createUser = async () => {
      if (!address) return;
      setLoading(true);
      setError(null);

      try {
        const res = await fetch("/api/user", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: address }),
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Failed to create user");
        }

        router.push("/counter");
      } catch (err: any) {
        console.error("Error creating user:", err);
        setError(err.message || "An unexpected error occurred");
      } finally {
        setLoading(false);
      }
    };

    if (isConnected && address) {
      createUser();
    }
  }, [isConnected, address, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-r from-blue-500 to-indigo-600">
      <div className="bg-white shadow-2xl rounded-2xl p-8 w-full max-w-md text-center">
        <h1 className="text-2xl font-bold mb-4 text-gray-800">
          Wallet Login
        </h1>

        {/* App description */}
        <p className="text-gray-600 mb-6 text-sm leading-relaxed">
          Welcome to the Wallet Counter Application. This platform allows users to securely 
          connect their cryptocurrency wallets and record usage-based counters. 
          Users can track their daily activity to monitor the number of clicks made each day, 
          and consult the global leaderboard to identify the wallets with the highest contributions.
        </p>

        {loading ? (
          <p className="text-blue-600 font-medium">Processing, please wait...</p>
        ) : (
          <div className="flex justify-center">
            <Wallet className="w-full flex justify-center">
              <ConnectWallet className="flex items-center justify-center space-x-2 px-4 py-5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition">
                <Avatar className="h-6 w-6" />
                <Name />
              </ConnectWallet>

              <WalletDropdown>
                <Identity className="px-4 pt-3 pb-2" hasCopyAddressOnClick>
                  <Avatar />
                  <Name />
                  <Address />
                  <EthBalance />
                </Identity>
              </WalletDropdown>
            </Wallet>
          </div>
        )}

        {error && <p className="mt-4 text-red-600 font-medium">{error}</p>}
      </div>
    </div>
  );
}
