"use client";

import { useState } from "react";
import { Filter, Download, ChevronUp, ChevronDown, CheckCircle2, CreditCard, RotateCcw } from "lucide-react";
import { type Receipt } from "@/lib/types";
import { isArabic, formatTime } from "@/lib/utils";
import { SkeletonRow } from "@/components/Skeleton";

type SortKey = "grand_total" | "time";
type SortDir = "asc" | "desc";

interface ReceiptsTableProps {
  receipts: Receipt[];
  totalCount: number;
  loading: boolean;
  onTogglePayment?: (receipt_id: string, is_paid: "TRUE" | "FALSE") => Promise<void>;
}

const PER_PAGE = 10;

export default function ReceiptsTable({ receipts, totalCount, loading, onTogglePayment }: ReceiptsTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>("time");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [page, setPage] = useState(1);
  const [paymentOverrides, setPaymentOverrides] = useState<Record<string, "TRUE" | "FALSE">>({});
  const [toggling, setToggling] = useState<Record<string, boolean>>({});

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
    setPage(1);
  }

  async function handleMarkPaid(receipt: Receipt) {
    if (!onTogglePayment) return;
    setPaymentOverrides((prev) => ({ ...prev, [receipt.receipt_id]: "TRUE" }));
    setToggling((prev) => ({ ...prev, [receipt.receipt_id]: true }));
    try {
      await onTogglePayment(receipt.receipt_id, "TRUE");
    } catch {
      setPaymentOverrides((prev) => {
        const reverted = { ...prev };
        delete reverted[receipt.receipt_id];
        return reverted;
      });
    } finally {
      setToggling((prev) => ({ ...prev, [receipt.receipt_id]: false }));
    }
  }

  async function handleUnmarkPaid(receipt: Receipt) {
    if (!onTogglePayment) return;
    setPaymentOverrides((prev) => ({ ...prev, [receipt.receipt_id]: "FALSE" }));
    setToggling((prev) => ({ ...prev, [receipt.receipt_id]: true }));
    try {
      await onTogglePayment(receipt.receipt_id, "FALSE");
    } catch {
      setPaymentOverrides((prev) => {
        const reverted = { ...prev };
        delete reverted[receipt.receipt_id];
        return reverted;
      });
    } finally {
      setToggling((prev) => ({ ...prev, [receipt.receipt_id]: false }));
    }
  }

  const sorted = [...receipts].sort((a, b) => {
    const mult = sortDir === "asc" ? 1 : -1;
    if (sortKey === "grand_total") {
      return (a.grand_total - b.grand_total) * mult;
    }
    return a.time.localeCompare(b.time) * mult;
  });

  const totalPages = Math.ceil(sorted.length / PER_PAGE);
  const paginated = sorted.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  function SortIcon({ col }: { col: SortKey }) {
    if (sortKey !== col)
      return <ChevronUp size={11} style={{ opacity: 0.3 }} />;
    return sortDir === "asc" ? (
      <ChevronUp size={11} style={{ color: "var(--primary)" }} />
    ) : (
      <ChevronDown size={11} style={{ color: "var(--primary)" }} />
    );
  }

  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{ backgroundColor: "var(--surface-container)" }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-5 py-4"
        style={{ borderBottom: "1px solid rgba(61, 73, 71, 0.2)" }}
      >
        <h3
          className="font-bold text-base"
          style={{ fontFamily: "Manrope, sans-serif", color: "var(--on-surface)" }}
        >
          Receipts
        </h3>
        <div className="flex items-center gap-2">
          <button
            className="p-1.5 rounded-lg transition-colors"
            style={{ color: "var(--on-surface-variant)" }}
          >
            <Filter size={15} />
          </button>
          <button
            className="p-1.5 rounded-lg transition-colors"
            style={{ color: "var(--on-surface-variant)" }}
          >
            <Download size={15} />
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ backgroundColor: "var(--surface-container-high)" }}>
              <th
                className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide"
                style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}
              >
                Order ID
              </th>
              <th
                className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide"
                style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}
              >
                Customer
              </th>
              <th
                className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide"
                style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}
              >
                Order Details
              </th>
              <th
                className="px-4 py-3 text-left cursor-pointer"
                onClick={() => handleSort("grand_total")}
              >
                <span
                  className="flex items-center gap-1 text-xs font-medium uppercase tracking-wide"
                  style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}
                >
                  Grand Total <SortIcon col="grand_total" />
                </span>
              </th>
              <th
                className="px-4 py-3 text-left cursor-pointer"
                onClick={() => handleSort("time")}
              >
                <span
                  className="flex items-center gap-1 text-xs font-medium uppercase tracking-wide"
                  style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}
                >
                  Time <SortIcon col="time" />
                </span>
              </th>
              <th
                className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide"
                style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}
              >
                Payment
              </th>
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: PER_PAGE }).map((_, i) => <SkeletonRow key={i} />)
              : paginated.map((receipt, i) => {
                  const arabicCustomer = isArabic(receipt.user_name);
                  const effectivePaid =
                    paymentOverrides[receipt.receipt_id] ?? receipt.is_paid ?? "FALSE";
                  const isPaid = effectivePaid === "TRUE";
                  const isProcessing = !!toggling[receipt.receipt_id];

                  return (
                    <tr
                      key={`${receipt.order_id}-${i}`}
                      className="transition-colors hover:bg-[var(--surface-container-high)]"
                      style={{
                        borderTop: i > 0 ? "1px solid rgba(61, 73, 71, 0.2)" : "none",
                      }}
                    >
                      {/* Order ID */}
                      <td className="px-4 py-3">
                        <span
                          className="font-semibold text-sm"
                          style={{ color: "var(--primary)", fontFamily: "Inter, sans-serif" }}
                        >
                          {receipt.order_id}
                        </span>
                      </td>

                      {/* Customer */}
                      <td
                        className="px-4 py-3 font-medium text-sm"
                        dir={arabicCustomer ? "rtl" : "ltr"}
                        style={{
                          color: "var(--on-surface)",
                          fontFamily: "Inter, sans-serif",
                          textAlign: arabicCustomer ? "right" : "left",
                        }}
                      >
                        {receipt.user_name}
                      </td>

                      {/* Order Details */}
                      <td className="px-4 py-3 max-w-[220px]">
                        <span
                          className="text-sm truncate block"
                          title={receipt.order_details}
                          style={{
                            color: "var(--on-surface-variant)",
                            fontFamily: "Inter, sans-serif",
                          }}
                        >
                          {receipt.order_details}
                        </span>
                      </td>

                      {/* Grand Total */}
                      <td
                        className="px-4 py-3 text-sm font-bold"
                        style={{ color: "var(--on-surface)", fontFamily: "Inter, sans-serif" }}
                      >
                        {receipt.grand_total.toLocaleString()} EGP
                      </td>

                      {/* Time */}
                      <td
                        className="px-4 py-3 text-sm"
                        style={{
                          color: "var(--on-surface-variant)",
                          fontFamily: "Inter, sans-serif",
                        }}
                      >
                        {formatTime(receipt.time)}
                      </td>

                      {/* Payment */}
                      <td className="px-4 py-3">
                        {isProcessing ? (
                          <span
                            className="px-3 py-1.5 rounded-lg text-xs font-medium"
                            style={{
                              color: "var(--on-surface-variant)",
                              fontFamily: "Inter, sans-serif",
                            }}
                          >
                            Saving...
                          </span>
                        ) : isPaid ? (
                          /* PAID — badge with undo on hover */
                          <div className="flex items-center gap-2">
                            <span
                              className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold"
                              style={{
                                backgroundColor: "rgba(0, 165, 114, 0.15)",
                                color: "var(--secondary)",
                                fontFamily: "Inter, sans-serif",
                              }}
                            >
                              <CheckCircle2 size={12} />
                              PAID
                            </span>
                            {onTogglePayment && (
                              <button
                                onClick={() => handleUnmarkPaid(receipt)}
                                title="Mark as unpaid"
                                className="p-1 rounded transition-opacity opacity-30 hover:opacity-80"
                                style={{ color: "var(--on-surface-variant)" }}
                              >
                                <RotateCcw size={11} />
                              </button>
                            )}
                          </div>
                        ) : (
                          /* UNPAID — prominent pay button */
                          onTogglePayment ? (
                            <button
                              onClick={() => handleMarkPaid(receipt)}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all hover:opacity-90 active:scale-95"
                              style={{
                                background: "linear-gradient(135deg, #6bd8cb, #29a195)",
                                color: "#0b1326",
                                fontFamily: "Inter, sans-serif",
                              }}
                            >
                              <CreditCard size={12} />
                              Mark Paid
                            </button>
                          ) : (
                            <span
                              className="px-3 py-1 rounded-full text-xs font-semibold"
                              style={{
                                backgroundColor: "rgba(147, 0, 10, 0.2)",
                                color: "var(--error)",
                                fontFamily: "Inter, sans-serif",
                              }}
                            >
                              UNPAID
                            </span>
                          )
                        )}
                      </td>
                    </tr>
                  );
                })}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div
        className="flex items-center justify-between px-4 py-3"
        style={{ borderTop: "1px solid rgba(61, 73, 71, 0.2)" }}
      >
        <span
          className="text-xs"
          style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}
        >
          Showing {paginated.length} of {totalCount} receipts
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-opacity disabled:opacity-40"
            style={{
              border: "1px solid rgba(255, 255, 255, 0.15)",
              color: "var(--on-surface-variant)",
              backgroundColor: "transparent",
              fontFamily: "Inter, sans-serif",
            }}
          >
            Previous
          </button>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-opacity disabled:opacity-40"
            style={{
              border: "1px solid rgba(255, 255, 255, 0.15)",
              color: "var(--on-surface-variant)",
              backgroundColor: "transparent",
              fontFamily: "Inter, sans-serif",
            }}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
