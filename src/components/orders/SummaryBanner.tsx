import { ShoppingBag, AlertCircle, Clock, TrendingUp, CheckCircle2, XCircle } from "lucide-react";
import { formatEGP } from "@/lib/utils";
import { SkeletonCard } from "@/components/Skeleton";

interface SummaryBannerProps {
  totalCount: number;
  pendingCount: number;
  approvedCount: number;
  rejectedCount: number;
  revenuePending: number;
  loading: boolean;
}

export default function SummaryBanner({
  totalCount,
  pendingCount,
  approvedCount,
  rejectedCount,
  revenuePending,
  loading,
}: SummaryBannerProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-5 gap-4">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-5 gap-4">
      {/* Total Orders Today */}
      <div
        className="rounded-xl p-5 relative overflow-hidden"
        style={{ backgroundColor: "var(--surface-container)" }}
      >
        <div className="absolute top-4 right-4 opacity-30">
          <ShoppingBag size={40} style={{ color: "var(--on-surface-variant)" }} />
        </div>
        <p
          className="text-xs font-medium uppercase tracking-widest mb-2"
          style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}
        >
          Total Orders
        </p>
        <p
          className="text-4xl font-black tracking-tight"
          style={{
            fontFamily: "Manrope, sans-serif",
            color: "var(--on-surface)",
            letterSpacing: "-0.02em",
          }}
        >
          {totalCount}
        </p>
        <p
          className="text-xs font-medium mt-2 flex items-center gap-1"
          style={{ color: "var(--secondary)", fontFamily: "Inter, sans-serif" }}
        >
          <TrendingUp size={11} />
          +12% from yesterday
        </p>
      </div>

      {/* Pending Approval */}
      <div
        className="rounded-xl p-5 relative overflow-hidden"
        style={{ backgroundColor: "var(--surface-container)" }}
      >
        <div className="absolute top-4 right-4 opacity-30">
          <AlertCircle size={40} style={{ color: "var(--on-surface-variant)" }} />
        </div>
        <p
          className="text-xs font-medium uppercase tracking-widest mb-2"
          style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}
        >
          Pending
        </p>
        <p
          className="text-4xl font-black tracking-tight"
          style={{
            fontFamily: "Manrope, sans-serif",
            color: "var(--primary)",
            letterSpacing: "-0.02em",
          }}
        >
          {pendingCount}
        </p>
        <p
          className="text-xs font-medium mt-2 flex items-center gap-1"
          style={{ color: "var(--tertiary)", fontFamily: "Inter, sans-serif" }}
        >
          <AlertCircle size={11} />
          Requires action
        </p>
      </div>

      {/* Approved */}
      <div
        className="rounded-xl p-5 relative overflow-hidden"
        style={{ backgroundColor: "var(--surface-container)" }}
      >
        <div className="absolute top-4 right-4 opacity-30">
          <CheckCircle2 size={40} style={{ color: "var(--on-surface-variant)" }} />
        </div>
        <p
          className="text-xs font-medium uppercase tracking-widest mb-2"
          style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}
        >
          Approved
        </p>
        <p
          className="text-4xl font-black tracking-tight"
          style={{
            fontFamily: "Manrope, sans-serif",
            color: "var(--secondary)",
            letterSpacing: "-0.02em",
          }}
        >
          {approvedCount}
        </p>
        <p
          className="text-xs font-medium mt-2 flex items-center gap-1"
          style={{ color: "var(--secondary)", fontFamily: "Inter, sans-serif" }}
        >
          <CheckCircle2 size={11} />
          Confirmed orders
        </p>
      </div>

      {/* Rejected */}
      <div
        className="rounded-xl p-5 relative overflow-hidden"
        style={{ backgroundColor: "var(--surface-container)" }}
      >
        <div className="absolute top-4 right-4 opacity-30">
          <XCircle size={40} style={{ color: "var(--on-surface-variant)" }} />
        </div>
        <p
          className="text-xs font-medium uppercase tracking-widest mb-2"
          style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}
        >
          Rejected
        </p>
        <p
          className="text-4xl font-black tracking-tight"
          style={{
            fontFamily: "Manrope, sans-serif",
            color: "var(--error)",
            letterSpacing: "-0.02em",
          }}
        >
          {rejectedCount}
        </p>
        <p
          className="text-xs font-medium mt-2 flex items-center gap-1"
          style={{ color: "var(--error)", fontFamily: "Inter, sans-serif" }}
        >
          <XCircle size={11} />
          Declined orders
        </p>
      </div>

    </div>
  );
}
