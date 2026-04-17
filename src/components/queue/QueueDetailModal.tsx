"use client";

import { useEffect } from "react";
import { X, CheckCircle2, User, Hash, Calendar, Clock, ShoppingBag, MessageSquare } from "lucide-react";
import { type QueueItem } from "@/lib/types";
import { formatEGP, isArabic, formatTime } from "@/lib/utils";

interface QueueDetailModalProps {
  item: QueueItem | null;
  completing: boolean;
  onClose: () => void;
  onComplete: (order_id: string) => void;
}

export default function QueueDetailModal({
  item,
  completing,
  onClose,
  onComplete,
}: QueueDetailModalProps) {
  useEffect(() => {
    if (!item) return;
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [item, onClose]);

  if (!item) return null;

  const arabicName = isArabic(item.user_name);

  const fields = [
    { icon: <User size={13} />,       label: "Customer",      value: item.user_name,    arabic: arabicName },
    { icon: <Hash size={13} />,       label: "Order ID",      value: item.order_id },
    { icon: <Calendar size={13} />,   label: "Date",          value: item.date },
    { icon: <Clock size={13} />,      label: "Time",          value: formatTime(item.time) },
    { icon: <ShoppingBag size={13} />,label: "Order Details", value: item.order_details, wide: true },
    { icon: null,                      label: "Total",         value: formatEGP(item.total_price), highlight: true },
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
              Queue Item Details
            </h2>
            <p className="text-xs mt-0.5" style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}>
              #{item.order_id}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span
              className="px-3 py-1 rounded-full text-xs font-semibold"
              style={{ backgroundColor: "rgba(147,0,10,0.2)", color: "var(--error)", fontFamily: "Inter, sans-serif" }}
            >
              PENDING
            </span>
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
          {fields.map(({ icon, label, value, arabic, highlight, wide }) => (
            <div
              key={label}
              className={`rounded-xl p-3${wide ? " col-span-2" : ""}`}
              style={{ backgroundColor: "var(--surface-container-high)" }}
            >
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
        {item.user_message && (
          <div className="rounded-xl p-4" style={{ backgroundColor: "var(--surface-container-high)" }}>
            <p
              className="text-xs mb-2 flex items-center gap-1"
              style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}
            >
              <MessageSquare size={13} /> Customer Message
            </p>
            <p className="text-sm" style={{ color: "var(--on-surface)", fontFamily: "Inter, sans-serif" }}>
              {item.user_message}
            </p>
          </div>
        )}

        {/* Action */}
        <button
          onClick={() => { onComplete(item.order_id); onClose(); }}
          disabled={completing}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-50"
          style={{ background: "linear-gradient(135deg, #6bd8cb, #29a195)", color: "#0b1326", fontFamily: "Inter, sans-serif" }}
        >
          <CheckCircle2 size={15} />
          {completing ? "Saving..." : "Mark as Done"}
        </button>
      </div>
    </div>
  );
}
