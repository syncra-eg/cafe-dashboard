"use client";

import { useEffect, useState, useCallback } from "react";
import { AlertCircle, RefreshCw, CheckCircle2, Clock } from "lucide-react";
import { getQueue, completeQueue } from "@/lib/api";
import { type QueueItem } from "@/lib/types";
import { useDashboard } from "@/components/DashboardContext";
import { formatEGP, isArabic, formatTime } from "@/lib/utils";
import { SkeletonRow } from "@/components/Skeleton";
import QueueDetailModal from "@/components/queue/QueueDetailModal";

export default function QueuePage() {
  const [items, setItems] = useState<QueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [completing, setCompleting] = useState<Record<string, boolean>>({});
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [selectedItem, setSelectedItem] = useState<QueueItem | null>(null);

  const { registerRefresh } = useDashboard();

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getQueue();
      if (res.success) {
        setItems(res.data ?? []);
        setDone({});
      } else {
        setError("API returned an error.");
      }
    } catch {
      setError("Failed to load queue. Check your connection.");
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

  async function handleComplete(order_id: string) {
    setCompleting((prev) => ({ ...prev, [order_id]: true }));
    try {
      const res = await completeQueue(order_id);
      if (res.success) {
        setDone((prev) => ({ ...prev, [order_id]: true }));
      }
    } catch {
      // no-op: keep item visible if API fails
    } finally {
      setCompleting((prev) => ({ ...prev, [order_id]: false }));
    }
  }

  const activeItems = items.filter((it) => !done[it.order_id]);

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
            Failed to load queue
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
            Active Queue
          </h1>
          <p
            className="text-sm mt-1"
            style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}
          >
            Orders pending fulfillment — mark each item done when ready.
          </p>
        </div>
        <div
          className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold shrink-0"
          style={{
            backgroundColor: loading
              ? "rgba(78, 222, 163, 0.08)"
              : activeItems.length > 0
              ? "rgba(147, 0, 10, 0.2)"
              : "rgba(0, 165, 114, 0.15)",
            color: loading
              ? "var(--secondary)"
              : activeItems.length > 0
              ? "var(--error)"
              : "var(--secondary)",
            fontFamily: "Inter, sans-serif",
          }}
        >
          <Clock size={12} />
          {loading ? "Loading..." : `${activeItems.length} pending`}
        </div>
      </div>

      {/* Queue Table */}
      <div
        className="rounded-xl overflow-hidden"
        style={{ backgroundColor: "var(--surface-container)" }}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ backgroundColor: "var(--surface-container-high)" }}>
                {[
                  "ORDER ID",
                  "DATE & TIME",
                  "CUSTOMER (العميل)",
                  "ORDER DETAILS",
                  "MESSAGE",
                  "TOTAL",
                  "ACTION",
                ].map((col) => (
                  <th
                    key={col}
                    className="px-4 py-3 text-left font-medium text-xs uppercase tracking-wide"
                    style={{
                      color: "var(--on-surface-variant)",
                      fontFamily: "Inter, sans-serif",
                    }}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => <SkeletonRow key={i} />)
              ) : activeItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <CheckCircle2 size={36} style={{ color: "var(--secondary)", opacity: 0.6 }} />
                      <p
                        className="text-sm font-medium"
                        style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}
                      >
                        Queue is clear — nothing pending
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                activeItems.map((item, i) => {
                  const arabicName = isArabic(item.user_name);
                  const isCompleting = !!completing[item.order_id];

                  return (
                    <tr
                      key={`${item.order_id}-${i}`}
                      className="transition-colors hover:bg-[var(--surface-container-high)]"
                      style={{
                        borderTop: i > 0 ? "1px solid rgba(61, 73, 71, 0.2)" : "none",
                        cursor: "pointer",
                      }}
                      onClick={() => setSelectedItem(item)}
                    >
                      {/* Order ID */}
                      <td className="px-4 py-4">
                        <span
                          className="font-semibold text-sm"
                          style={{ color: "var(--primary)", fontFamily: "Inter, sans-serif" }}
                        >
                          {item.order_id}
                        </span>
                      </td>

                      {/* Date & Time */}
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div
                          className="font-medium text-sm"
                          style={{ color: "var(--on-surface)", fontFamily: "Inter, sans-serif" }}
                        >
                          {item.date}
                        </div>
                        <div
                          className="text-xs mt-0.5"
                          style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}
                        >
                          {formatTime(item.time)}
                        </div>
                      </td>

                      {/* Customer */}
                      <td
                        className="px-4 py-4 font-medium"
                        dir={arabicName ? "rtl" : "ltr"}
                        style={{
                          textAlign: arabicName ? "right" : "left",
                          color: "var(--on-surface)",
                          fontFamily: "Inter, sans-serif",
                        }}
                      >
                        {item.user_name}
                      </td>

                      {/* Order Details */}
                      <td className="px-4 py-4 max-w-[220px]">
                        <span
                          className="text-sm block truncate"
                          title={item.order_details}
                          style={{ color: "var(--on-surface)", fontFamily: "Inter, sans-serif" }}
                        >
                          {item.order_details || "—"}
                        </span>
                      </td>

                      {/* Message */}
                      <td className="px-4 py-4 max-w-[180px]">
                        <span
                          className="text-sm block truncate"
                          title={item.user_message}
                          style={{
                            color: item.user_message ? "var(--on-surface)" : "var(--on-surface-variant)",
                            fontFamily: "Inter, sans-serif",
                            fontStyle: item.user_message ? "normal" : "italic",
                          }}
                        >
                          {item.user_message || "—"}
                        </span>
                      </td>

                      {/* Total */}
                      <td
                        className="px-4 py-4 text-sm font-bold whitespace-nowrap"
                        style={{ color: "var(--on-surface)", fontFamily: "Inter, sans-serif" }}
                      >
                        {formatEGP(item.total_price)}
                      </td>

                      {/* Action */}
                      <td className="px-4 py-4" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => handleComplete(item.order_id)}
                          disabled={isCompleting}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all disabled:opacity-50 hover:opacity-90"
                          style={{
                            background: "linear-gradient(135deg, #6bd8cb, #29a195)",
                            color: "#0b1326",
                            fontFamily: "Inter, sans-serif",
                          }}
                        >
                          <CheckCircle2 size={13} />
                          {isCompleting ? "Saving..." : "Done"}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div
          className="flex items-center px-4 py-3"
          style={{ borderTop: "1px solid rgba(61, 73, 71, 0.2)" }}
        >
          <span
            className="text-xs"
            style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}
          >
            {loading
              ? "Loading queue..."
              : `${activeItems.length} active item${activeItems.length !== 1 ? "s" : ""} • ${items.length - activeItems.length} completed this session`}
          </span>
        </div>
      </div>

      <QueueDetailModal
        item={selectedItem}
        completing={selectedItem ? !!completing[selectedItem.order_id] : false}
        onClose={() => setSelectedItem(null)}
        onComplete={handleComplete}
      />
    </div>
  );
}
