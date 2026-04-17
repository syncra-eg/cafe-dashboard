import { AlertTriangle } from "lucide-react";
import { type Order } from "@/lib/types";
import { formatEGP, isArabic } from "@/lib/utils";

interface CriticalApprovalsProps {
  pendingOrders: Order[];
  onReview: (order: Order) => void;
}

export default function CriticalApprovals({ pendingOrders, onReview }: CriticalApprovalsProps) {
  const top3 = [...pendingOrders]
    .sort((a, b) => b.total_price - a.total_price)
    .slice(0, 3);

  return (
    <div
      className="rounded-xl p-5 flex flex-col gap-4 h-full"
      style={{ backgroundColor: "var(--surface-container)" }}
    >
      <h3
        className="font-bold text-base flex items-center gap-2"
        style={{ fontFamily: "Manrope, sans-serif", color: "var(--on-surface)" }}
      >
        <span style={{ color: "#f59e0b" }}>⚠</span>
        Critical Approvals (Higher Priority)
      </h3>

      {top3.length === 0 ? (
        <p
          className="text-sm"
          style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}
        >
          No pending approvals.
        </p>
      ) : (
        <div className="space-y-3">
          {top3.map((order) => {
            const arabicName = isArabic(order.user_name);
            return (
              <div
                key={order.row_number}
                className="flex items-center justify-between gap-3 p-3 rounded-lg"
                style={{ backgroundColor: "var(--surface-container-high)" }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: "rgba(245, 158, 11, 0.15)" }}
                  >
                    <AlertTriangle size={14} style={{ color: "#f59e0b" }} />
                  </div>
                  <div className="min-w-0">
                    <p
                      className="text-sm font-semibold truncate"
                      style={{ color: "var(--on-surface)", fontFamily: "Inter, sans-serif" }}
                    >
                      {order.item}
                    </p>
                    <p
                      className="text-xs truncate"
                      dir={arabicName ? "rtl" : "ltr"}
                      style={{
                        color: "var(--on-surface-variant)",
                        fontFamily: "Inter, sans-serif",
                        textAlign: arabicName ? "right" : "left",
                      }}
                    >
                      Customer: {order.user_name}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className="text-sm font-bold whitespace-nowrap"
                    style={{ color: "var(--primary)", fontFamily: "Manrope, sans-serif" }}
                  >
                    {formatEGP(order.total_price)}
                  </span>
                  <button
                    onClick={() => onReview(order)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-opacity hover:opacity-90"
                    style={{
                      background: "linear-gradient(135deg, #6bd8cb, #29a195)",
                      color: "#0b1326",
                      fontFamily: "Inter, sans-serif",
                    }}
                  >
                    REVIEW NOW
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
