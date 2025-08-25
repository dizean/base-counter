/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import { useState, useEffect } from "react";
import { useAccount } from "wagmi";
import { supabase } from "@/app/config/client";

export default function CounterPage() {
  const { address, isConnected } = useAccount();
  const [userTotal, setUserTotal] = useState<number | null>(null);
  const [dailyTotal, setDailyTotal] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    if (!isConnected || !address) return;
    fetchData();
  }, [isConnected, address]);

  const fetchData = async () => {
    setInitialLoading(true);

    const [userRes, dailyRes] = await Promise.all([
      supabase
        .from("users")
        .select("total_counter")
        .eq("wallet", address)
        .maybeSingle(),
      supabase
        .from("daily_counters")
        .select("total_clicks")
        .eq("wallet", address)
        .eq("day", today)
        .maybeSingle(),
    ]);

    setUserTotal(userRes.data?.total_counter ?? 0);
    setDailyTotal(dailyRes.data?.total_clicks ?? 0);
    setInitialLoading(false);
  };

  const handleIncrement = async () => {
    if (!address) return;
    setLoading(true);

    try {
      const { data: userData } = await supabase
        .from("users")
        .select("total_counter")
        .eq("wallet", address)
        .maybeSingle();

      const newUserTotal = (userData?.total_counter ?? 0) + 1;

      await supabase.from("users").upsert(
        { wallet: address, total_counter: newUserTotal },
        { onConflict: "wallet" }
      );

      const { data: dailyData } = await supabase
        .from("daily_counters")
        .select("total_clicks")
        .eq("wallet", address)
        .eq("day", today)
        .maybeSingle();

      const newDailyTotal = (dailyData?.total_clicks ?? 0) + 1;

      await supabase.from("daily_counters").upsert(
        { wallet: address, day: today, total_clicks: newDailyTotal },
        { onConflict: "wallet,day" }
      );

      setUserTotal(newUserTotal);
      setDailyTotal(newDailyTotal);
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-2xl font-semibold text-blue-700">Loading, please wait...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-blue-100 to-blue-200 p-6">
      <h2 className="text-4xl font-extrabold text-blue-800 mb-6">Click Counter</h2>

      <div className="bg-white shadow-2xl rounded-3xl p-8 w-full max-w-sm text-center">
        <div className="mb-6">
          <p className="text-lg text-gray-500">Your Total Clicks</p>
          <p className="text-6xl font-bold text-blue-700">{userTotal}</p>
        </div>

        <div className="mb-8">
          <p className="text-lg text-gray-500">Today&apos;s Clicks</p>
          <p className="text-5xl font-bold text-blue-600">{dailyTotal}</p>
        </div>

        <button
          onClick={handleIncrement}
          disabled={loading}
          className="w-full py-6 bg-blue-600 text-white text-2xl font-bold rounded-3xl shadow-lg hover:bg-blue-700 transition-transform transform active:scale-95"
        >
          {loading ? "Processing..." : "Click Me!"}
        </button>
      </div>
    </div>
  );
}
