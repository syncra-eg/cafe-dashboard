"use client";

import { useEffect, useState, useCallback } from "react";
import { AlertCircle, RefreshCw, Receipt as ReceiptIcon } from "lucide-react";
import { getReceipts, togglePayment } from "@/lib/api";
import { type Receipt } from "@/lib/types";
import { useDashboard } from "@/components/DashboardContext";
import { formatEGP } from "@/lib/utils";
import ReceiptsTable from "@/components/analytics/ReceiptsTable";

export default function ReceiptsPage() {
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { registerRefresh } = useDashboard();

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getReceipts();
      if (res.success) {
        setReceipts(res.data ?? []);
      } else {
        setError("API returned an error.");
      }
    } catch {
      setError("Failed to load receipts. Check your connection.");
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

  // Derived summary stats — revenue and table use paid receipts only (is_paid = "TRUE")
  const paidReceipts = receipts.filter((r) => r.is_paid === "TRUE");
  const totalRevenue = paidReceipts.reduce((s, r) => s + (r.grand_total ?? 0), 0);
  const paidCount = paidReceipts.length;
  const unpaidCount = receipts.length - paidCount;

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
            Failed to load receipts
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
            Receipts
          </h1>
          <p
            className="text-sm mt-1"
            style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}
          >
            All order receipts — toggle payment status per receipt.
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
          <ReceiptIcon size={12} />
          {loading ? "Loading..." : `${receipts.length} total`}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          {
            label: "Total Revenue",
            value: loading ? "—" : formatEGP(totalRevenue),
            accent: "var(--primary)",
            bg: "rgba(107, 216, 203, 0.08)",
          },
          {
            label: "Paid",
            value: loading ? "—" : String(paidCount),
            accent: "var(--secondary)",
            bg: "rgba(0, 165, 114, 0.1)",
          },
          {
            label: "Unpaid",
            value: loading ? "—" : String(unpaidCount),
            accent: "var(--error)",
            bg: "rgba(147, 0, 10, 0.15)",
          },
        ].map(({ label, value, accent, bg }) => (
          <div
            key={label}
            className="rounded-xl p-5"
            style={{ backgroundColor: "var(--surface-container)" }}
          >
            <p
              className="text-xs font-medium uppercase tracking-wide mb-2"
              style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}
            >
              {label}
            </p>
            <div
              className="inline-flex items-center px-3 py-1.5 rounded-lg text-xl font-black"
              style={{ backgroundColor: bg, color: accent, fontFamily: "Manrope, sans-serif" }}
            >
              {value}
            </div>
          </div>
        ))}
      </div>

      {/* Receipts Table */}
      <ReceiptsTable
        receipts={receipts}
        totalCount={receipts.length}
        loading={loading}
        onTogglePayment={async (receipt_id, is_paid) => {
          await togglePayment(receipt_id, is_paid);
        }}
      />
    </div>
  );
}
