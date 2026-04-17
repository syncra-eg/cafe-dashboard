import Link from "next/link";
import { formatEGP } from "@/lib/utils";

interface WeeklyInsightProps {
  totalCount: number;
  approvedCount: number;
  pendingCount: number;
  revenuePending: number;
}

export default function WeeklyInsight({
  totalCount,
  approvedCount,
  pendingCount,
  revenuePending,
}: WeeklyInsightProps) {
  const approvalRate = totalCount > 0 ? Math.round((approvedCount / totalCount) * 100) : 0;

  let headline: string;
  let body: string;

  if (totalCount === 0) {
    headline = "No orders yet today.";
    body = "New orders will appear here once customers start placing them.";
  } else if (pendingCount === 0) {
    headline = `All ${totalCount} orders processed.`;
    body = "The queue is clear — great work keeping up with approvals today.";
  } else if (approvalRate >= 70) {
    headline = `${approvalRate}% approval rate today.`;
    body = `${pendingCount} order${pendingCount !== 1 ? "s" : ""} still pending — ${formatEGP(revenuePending)} in revenue awaiting action.`;
  } else {
    headline = `${pendingCount} order${pendingCount !== 1 ? "s" : ""} need your attention.`;
    body = `Approval rate is ${approvalRate}%. Clearing the queue could unlock ${formatEGP(revenuePending)} in pending revenue.`;
  }

  return (
    <div
      className="rounded-xl p-6 flex flex-col justify-between h-full"
      style={{ background: "linear-gradient(135deg, #6bd8cb 0%, #29a195 100%)" }}
    >
      <div>
        <p
          className="text-xs font-bold uppercase tracking-widest mb-4 opacity-70"
          style={{ fontFamily: "Inter, sans-serif", color: "#0b1326" }}
        >
          Today&apos;s Insight
        </p>
        <h3
          className="text-2xl font-black leading-tight mb-3"
          style={{ fontFamily: "Manrope, sans-serif", color: "#0b1326", letterSpacing: "-0.02em" }}
        >
          {headline}
        </h3>
        <p
          className="text-sm leading-relaxed opacity-80"
          style={{ color: "#0b1326", fontFamily: "Inter, sans-serif" }}
        >
          {body}
        </p>
      </div>
      <div className="mt-6 flex items-center gap-4">
        <div className="flex gap-3 text-xs font-semibold" style={{ color: "#0b1326", fontFamily: "Inter, sans-serif" }}>
          <span className="opacity-70">{approvedCount} approved</span>
          <span>·</span>
          <span className="opacity-70">{pendingCount} pending</span>
        </div>
        <Link
          href="/analytics"
          className="ml-auto text-sm font-medium underline underline-offset-2 transition-opacity hover:opacity-70 whitespace-nowrap"
          style={{ color: "#0b1326", fontFamily: "Inter, sans-serif" }}
        >
          View Full Report →
        </Link>
      </div>
    </div>
  );
}
