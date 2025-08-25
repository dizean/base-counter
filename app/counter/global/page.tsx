/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/app/config/client";

type GlobalLog = { day: string; wallet: string; total_clicks: number };

export default function GlobalLogsPage() {
  const [logs, setLogs] = useState<GlobalLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGlobalLogs();
  }, []);

  const fetchGlobalLogs = async () => {
    setLoading(true);

    // Fetch day, wallet, total_clicks
    const { data, error } = await supabase
      .from("daily_counters")
      .select("day, wallet, total_clicks")
      .order("day", { ascending: false });

    if (error) {
      console.error("Error fetching global logs:", error);
      setLogs([]);
      setLoading(false);
      return;
    }
    console.log(data)
    setLogs(data ?? []);
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto p-6 bg-blue-50 rounded-xl shadow text-center text-blue-700 text-lg">
        Loading global logs, please wait...
      </div>
    );
  }
  if (logs.length === 0) {
    return (
      <div className="max-w-3xl mx-auto p-6 bg-blue-50 rounded-xl shadow text-center text-blue-700 text-lg">
        No global logs found yet.
      </div>
    );
  }
  return (
    <div className="max-w-3xl mx-auto p-6 bg-blue-50 rounded-xl shadow">
      <h2 className="text-2xl font-bold text-blue-700 text-center mb-6">
        Global Daily Logs
      </h2>

      <table className="w-full border-collapse border border-blue-200 bg-white rounded-lg overflow-hidden">
        <thead>
          <tr className="bg-blue-100 text-blue-900">
            <th className="border border-blue-200 px-4 py-2">Date</th>
            <th className="border border-blue-200 px-4 py-2">Wallet</th>
            <th className="border border-blue-200 px-4 py-2">Total Clicks</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log, idx) => (
            <tr key={`${log.day}-${log.wallet}-${idx}`} className="hover:bg-blue-50">
              <td className="border border-blue-200 px-4 py-2">{log.day}</td>
              <td className="border border-blue-200 px-4 py-2">{log.wallet}</td>
              <td className="border border-blue-200 px-4 py-2">{log.total_clicks}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
