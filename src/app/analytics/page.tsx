"use client";

import { useEffect, useState, useCallback } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { getAnalytics } from "@/lib/api";
import { type AnalyticsKPIs } from "@/lib/types";
import { useDashboard } from "@/components/DashboardContext";
import KPICards from "@/components/analytics/KPICards";
import OrdersLineChart from "@/components/analytics/OrdersLineChart";
import TopItemsDonut from "@/components/analytics/TopItemsDonut";
import RevenueBarChart from "@/components/analytics/RevenueBarChart";

interface AnalyticsData {
  kpis: AnalyticsKPIs;
  revenue_by_customer: { name: string; total: number }[];
  orders_over_time: { hour: string; count: number }[];
  top_items: { item: string; count: number; percentage: number }[];
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { registerRefresh } = useDashboard();

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getAnalytics();
      if (res.success) {
        setData({
          kpis: res.kpis,
          revenue_by_customer: res.revenue_by_customer,
          orders_over_time: res.orders_over_time,
          top_items: res.top_items,
        });
      } else {
        setError("API returned an error.");
      }
    } catch {
      setError("Failed to load analytics. Check your connection.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    registerRefresh(fetchData);
  }, [registerRefresh, fetchData]);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 p-6">
        <div
          className="rounded-xl p-8 flex flex-col items-center gap-4 max-w-sm text-center"
          style={{ backgroundColor: "var(--surface-container)" }}
        >
          <AlertCircle size={40} style={{ color: "var(--error)" }} />
          <p
            className="font-semibold"
            style={{ fontFamily: "Manrope, sans-serif", color: "var(--on-surface)" }}
          >
            Failed to load data
          </p>
          <p
            className="text-sm"
            style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}
          >
            {error}
          </p>
          <button
            onClick={fetchData}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold"
            style={{
              background: "linear-gradient(135deg, #6bd8cb, #29a195)",
              color: "#0b1326",
              fontFamily: "Inter, sans-serif",
            }}
          >
            <RefreshCw size={14} />
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1
            className="text-3xl font-black tracking-tight"
            style={{
              fontFamily: "Manrope, sans-serif",
              color: "var(--on-surface)",
              letterSpacing: "-0.02em",
            }}
          >
            Analytics Hub
          </h1>
          <p
            className="text-sm mt-1"
            style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}
          >
            Real-time performance metrics and business intelligence.
          </p>
        </div>
        <div
          className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold shrink-0"
          style={{
            backgroundColor: "rgba(78, 222, 163, 0.1)",
            color: "var(--secondary)",
            fontFamily: "Inter, sans-serif",
          }}
        >
          <span
            className="w-2 h-2 rounded-full animate-pulse"
            style={{ backgroundColor: "var(--secondary)" }}
          />
          LIVE UPDATES
        </div>
      </div>

      {/* KPI Cards */}
      <KPICards kpis={data?.kpis ?? null} loading={loading} />

      {/* Charts Row */}
      <div className="grid gap-4" style={{ gridTemplateColumns: "3fr 2fr" }}>
        <OrdersLineChart
          data={data?.orders_over_time ?? []}
          loading={loading}
        />
        <TopItemsDonut
          items={data?.top_items ?? []}
          loading={loading}
        />
      </div>

      {/* Revenue Bar Chart */}
      <RevenueBarChart
        data={data?.revenue_by_customer ?? []}
        loading={loading}
      />
    </div>
  );
}
