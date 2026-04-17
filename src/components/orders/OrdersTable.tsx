import { CheckCircle, XCircle } from "lucide-react";
import { type Order } from "@/lib/types";
import { formatEGP, isArabic, formatTime } from "@/lib/utils";
import { SkeletonRow } from "@/components/Skeleton";

type EffectiveStatus = "PENDING" | "APPROVED" | "REJECTED";

interface OrdersTableProps {
  orders: Order[];
  overrides: Record<number, EffectiveStatus>;
  loading: boolean;
  currentPage: number;
  totalFiltered: number;
  perPage: number;
  onApprove: (row_number: number, order_id: string) => void;
  onReject: (row_number: number, order_id: string) => void;
  onPrevPage: () => void;
  onNextPage: () => void;
  onRowClick?: (order: Order) => void;
}

function getEffectiveStatus(order: Order, overrides: Record<number, EffectiveStatus>): EffectiveStatus {
  if (overrides[order.row_number]) return overrides[order.row_number];
  if (order.is_approved === "TRUE") return "APPROVED";
  if (order.is_approved === "REJECTED") return "REJECTED";
  return "PENDING";
}

export default function OrdersTable({
  orders,
  overrides,
  loading,
  currentPage,
  totalFiltered,
  perPage,
  onApprove,
  onReject,
  onPrevPage,
  onNextPage,
  onRowClick,
}: OrdersTableProps) {
  const start = (currentPage - 1) * perPage + 1;
  const end = Math.min(currentPage * perPage, totalFiltered);

  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{ backgroundColor: "var(--surface-container)" }}
    >
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ backgroundColor: "var(--surface-container-high)" }}>
              {[
                "DATE & TIME",
                "USER NAME\n(العميل)",
                "ITEM (المنتج)",
                "QTY",
                "PRICE",
                "TOTAL",
                "MESSAGE",
                "STATUS",
                "ACTIONS",
              ].map((col) => (
                <th
                  key={col}
                  className="px-4 py-3 text-left font-medium text-xs uppercase tracking-wide whitespace-pre-line"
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
            {loading
              ? Array.from({ length: 3 }).map((_, i) => <SkeletonRow key={i} />)
              : orders.map((order, i) => {
                  const status = getEffectiveStatus(order, overrides);
                  const arabicName = isArabic(order.user_name);
                  const arabicItem = isArabic(order.item);

                  return (
                    <tr
                      key={`${order.row_number}-${i}`}
                      className="transition-colors hover:bg-[var(--surface-container-high)]"
                      style={{
                        borderTop: i > 0 ? "1px solid rgba(61, 73, 71, 0.2)" : "none",
                        cursor: onRowClick ? "pointer" : "default",
                      }}
                      onClick={() => onRowClick?.(order)}
                    >
                      {/* Date & Time */}
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div
                          className="font-medium text-sm"
                          style={{ color: "var(--on-surface)", fontFamily: "Inter, sans-serif" }}
                        >
                          {order.date}
                        </div>
                        <div
                          className="text-xs mt-0.5"
                          style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}
                        >
                          {formatTime(order.time)}
                        </div>
                      </td>

                      {/* User Name */}
                      <td
                        className="px-4 py-4"
                        dir={arabicName ? "rtl" : "ltr"}
                        style={{
                          textAlign: arabicName ? "right" : "left",
                          color: "var(--on-surface)",
                          fontFamily: "Inter, sans-serif",
                          fontWeight: 500,
                        }}
                      >
                        {order.user_name}
                      </td>

                      {/* Item */}
                      <td
                        className="px-4 py-4 max-w-[180px]"
                        dir={arabicItem ? "rtl" : "ltr"}
                        style={{
                          textAlign: arabicItem ? "right" : "left",
                          color: "var(--on-surface)",
                          fontFamily: "Inter, sans-serif",
                        }}
                      >
                        {order.item}
                      </td>

                      {/* QTY */}
                      <td
                        className="px-4 py-4 text-sm font-medium"
                        style={{ color: "var(--on-surface)" }}
                      >
                        {order.quantity}
                      </td>

                      {/* Price */}
                      <td
                        className="px-4 py-4 text-sm whitespace-nowrap"
                        style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}
                      >
                        {formatEGP(order.price_per_item)}
                      </td>

                      {/* Total */}
                      <td
                        className="px-4 py-4 text-sm font-bold whitespace-nowrap"
                        style={{ color: "var(--on-surface)", fontFamily: "Inter, sans-serif" }}
                      >
                        {formatEGP(order.total_price)}
                      </td>

                      {/* Message */}
                      <td className="px-4 py-4 max-w-[200px]">
                        <span
                          className="text-sm block truncate"
                          title={order.user_message}
                          style={{
                            color: order.user_message ? "var(--on-surface)" : "var(--on-surface-variant)",
                            fontFamily: "Inter, sans-serif",
                            fontStyle: order.user_message ? "normal" : "italic",
                          }}
                        >
                          {order.user_message || "—"}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-4 py-4">
                        {status === "PENDING" && (
                          <span
                            className="px-3 py-1 rounded-full text-xs font-semibold"
                            style={{
                              backgroundColor: "rgba(147, 0, 10, 0.3)",
                              color: "var(--error)",
                              fontFamily: "Inter, sans-serif",
                            }}
                          >
                            PENDING
                          </span>
                        )}
                        {status === "APPROVED" && (
                          <span
                            className="px-3 py-1 rounded-full text-xs font-semibold"
                            style={{
                              backgroundColor: "rgba(0, 165, 114, 0.2)",
                              color: "var(--secondary)",
                              fontFamily: "Inter, sans-serif",
                            }}
                          >
                            APPROVED
                          </span>
                        )}
                        {status === "REJECTED" && (
                          <span
                            className="px-3 py-1 rounded-full text-xs font-semibold"
                            style={{
                              backgroundColor: "rgba(251, 146, 60, 0.15)",
                              color: "#fb923c",
                              fontFamily: "Inter, sans-serif",
                            }}
                          >
                            REJECTED
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-4" onClick={(e) => e.stopPropagation()}>
                        {status === "PENDING" ? (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => onApprove(order.row_number, order.order_id)}
                              className="p-1.5 rounded-full transition-all hover:scale-110"
                              style={{
                                backgroundColor: "rgba(78, 222, 163, 0.15)",
                                color: "var(--secondary)",
                              }}
                              title="Approve"
                            >
                              <CheckCircle size={15} />
                            </button>
                            <button
                              onClick={() => onReject(order.row_number, order.order_id)}
                              className="p-1.5 rounded-full transition-all hover:scale-110"
                              style={{
                                backgroundColor: "rgba(255, 77, 77, 0.15)",
                                color: "var(--error)",
                              }}
                              title="Reject"
                            >
                              <XCircle size={15} />
                            </button>
                          </div>
                        ) : status === "REJECTED" ? (
                          <span
                            className="text-xs italic"
                            style={{ color: "#fb923c", fontFamily: "Inter, sans-serif" }}
                          >
                            Declined
                          </span>
                        ) : (
                          <span
                            className="text-xs italic"
                            style={{
                              color: "var(--on-surface-variant)",
                              fontFamily: "Inter, sans-serif",
                            }}
                          >
                            Processed
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div
        className="flex items-center justify-between px-4 py-3"
        style={{ borderTop: "1px solid rgba(61, 73, 71, 0.2)" }}
      >
        <span
          className="text-xs"
          style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}
        >
          {totalFiltered > 0
            ? `Showing ${start} to ${end} of ${totalFiltered} orders`
            : "No orders found"}
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={onPrevPage}
            disabled={currentPage === 1}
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
            onClick={onNextPage}
            disabled={end >= totalFiltered}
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
