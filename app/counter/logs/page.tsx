/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/app/config/client";
import { useAccount } from "wagmi";

type Log = { day: string; total_clicks: number };

export default function LogsPage() {
  const { address, isConnected } = useAccount();
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true); // 🔹 loading state

  useEffect(() => {
    if (!isConnected || !address) return;
    fetchLogs();
  }, [isConnected, address]);

  const fetchLogs = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("daily_counters")
      .select("day, total_clicks")
      .eq("wallet", address)
      .order("day", { ascending: false });

    if (error) {
      console.error("Error fetching logs:", error);
      setLogs([]);
    } else {
      setLogs(data ?? []);
    }

    setLoading(false);
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto p-6 bg-blue-50 rounded-xl shadow text-center text-blue-700 text-lg">
        Loading, please wait...
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <div className="max-w-3xl mx-auto p-6 bg-blue-50 rounded-xl shadow text-center text-blue-700 text-lg">
        No logs found for your wallet yet.
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-6 bg-blue-50 rounded-xl shadow">
      <h2 className="text-2xl font-bold text-blue-700 text-center mb-6">
        Daily Logs
      </h2>

      <table className="w-full border-collapse border border-blue-200 bg-white rounded-lg overflow-hidden">
        <thead>
          <tr className="bg-blue-100 text-blue-900">
            <th className="border border-blue-200 px-4 py-2">Date</th>
            <th className="border border-blue-200 px-4 py-2">Total Clicks</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <tr key={log.day} className="hover:bg-blue-50">
              <td className="border border-blue-200 px-4 py-2">{log.day}</td>
              <td className="border border-blue-200 px-4 py-2">
                {log.total_clicks}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
