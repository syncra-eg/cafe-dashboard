"use client";

import { useEffect } from "react";
import { X, CheckCircle, XCircle, User, ShoppingBag, Hash, Calendar, Clock, MessageSquare } from "lucide-react";
import { type Order } from "@/lib/types";
import { formatEGP, isArabic, formatTime } from "@/lib/utils";

type EffectiveStatus = "PENDING" | "APPROVED" | "REJECTED";

interface OrderDetailModalProps {
  order: Order | null;
  overrides: Record<number, EffectiveStatus>;
  onClose: () => void;
  onApprove: (row_number: number, order_id: string) => void;
  onReject: (row_number: number, order_id: string) => void;
}

function getStatus(order: Order, overrides: Record<number, EffectiveStatus>): EffectiveStatus {
  if (overrides[order.row_number]) return overrides[order.row_number];
  if (order.is_approved === "TRUE") return "APPROVED";
  if (order.is_approved === "REJECTED") return "REJECTED";
  return "PENDING";
}

export default function OrderDetailModal({
  order,
  overrides,
  onClose,
  onApprove,
  onReject,
}: OrderDetailModalProps) {
  useEffect(() => {
    if (!order) return;
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [order, onClose]);

  if (!order) return null;

  const status = getStatus(order, overrides);
  const arabicName = isArabic(order.user_name);
  const arabicItem = isArabic(order.item);

  const fields = [
    { icon: <User size={13} />,       label: "Customer",    value: order.user_name,          arabic: arabicName },
    { icon: <Hash size={13} />,       label: "Order ID",    value: order.order_id },
    { icon: <Calendar size={13} />,   label: "Date",        value: order.date },
    { icon: <Clock size={13} />,      label: "Time",        value: formatTime(order.time) },
    { icon: <ShoppingBag size={13} />,label: "Item",        value: order.item,               arabic: arabicItem },
    { icon: null,                      label: "Quantity",    value: String(order.quantity) },
    { icon: null,                      label: "Price / Item",value: formatEGP(order.price_per_item) },
    { icon: null,                      label: "Total",       value: formatEGP(order.total_price), highlight: true },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-2xl p-6 space-y-5"
        style={{ backgroundColor: "var(--surface-container)" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2
              className="text-xl font-black tracking-tight"
              style={{ fontFamily: "Manrope, sans-serif", color: "var(--on-surface)", letterSpacing: "-0.02em" }}
            >
              Order Details
            </h2>
            <p className="text-xs mt-0.5" style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}>
              #{order.order_id}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {status === "PENDING" && (
              <span className="px-3 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: "rgba(147,0,10,0.3)", color: "var(--error)", fontFamily: "Inter, sans-serif" }}>PENDING</span>
            )}
            {status === "APPROVED" && (
              <span className="px-3 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: "rgba(0,165,114,0.2)", color: "var(--secondary)", fontFamily: "Inter, sans-serif" }}>APPROVED</span>
            )}
            {status === "REJECTED" && (
              <span className="px-3 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: "rgba(251,146,60,0.15)", color: "#fb923c", fontFamily: "Inter, sans-serif" }}>REJECTED</span>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg transition-opacity hover:opacity-70"
              style={{ color: "var(--on-surface-variant)" }}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Detail grid */}
        <div className="grid grid-cols-2 gap-3">
          {fields.map(({ icon, label, value, arabic, highlight }) => (
            <div key={label} className="rounded-xl p-3" style={{ backgroundColor: "var(--surface-container-high)" }}>
              <p
                className="text-xs mb-1 flex items-center gap-1"
                style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}
              >
                {icon}{label}
              </p>
              <p
                className="text-sm font-semibold"
                dir={arabic ? "rtl" : "ltr"}
                style={{
                  color: highlight ? "var(--primary)" : "var(--on-surface)",
                  fontFamily: "Inter, sans-serif",
                  textAlign: arabic ? "right" : "left",
                }}
              >
                {value || "—"}
              </p>
            </div>
          ))}
        </div>

        {/* Customer message */}
        {order.user_message && (
          <div className="rounded-xl p-4" style={{ backgroundColor: "var(--surface-container-high)" }}>
            <p
              className="text-xs mb-2 flex items-center gap-1"
              style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}
            >
              <MessageSquare size={13} /> Customer Message
            </p>
            <p className="text-sm" style={{ color: "var(--on-surface)", fontFamily: "Inter, sans-serif" }}>
              {order.user_message}
            </p>
          </div>
        )}

        {/* Actions */}
        {status === "PENDING" && (
          <div className="flex gap-3 pt-1">
            <button
              onClick={() => { onApprove(order.row_number, order.order_id); onClose(); }}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-opacity hover:opacity-90"
              style={{ background: "linear-gradient(135deg, #6bd8cb, #29a195)", color: "#0b1326", fontFamily: "Inter, sans-serif" }}
            >
              <CheckCircle size={15} /> Approve
            </button>
            <button
              onClick={() => { onReject(order.row_number, order.order_id); onClose(); }}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-opacity hover:opacity-90"
              style={{ backgroundColor: "rgba(147,0,10,0.2)", color: "var(--error)", fontFamily: "Inter, sans-serif" }}
            >
              <XCircle size={15} /> Reject
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
