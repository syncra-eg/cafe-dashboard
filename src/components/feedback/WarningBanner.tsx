import { AlertTriangle } from "lucide-react";

interface WarningBannerProps {
  negativeRate: number;
  onViewCritical: () => void;
}

export default function WarningBanner({ negativeRate, onViewCritical }: WarningBannerProps) {
  return (
    <div
      className="flex items-center justify-between gap-4 px-5 py-4 rounded-xl"
      style={{
        backgroundColor: "rgba(147, 0, 10, 0.25)",
        borderLeft: "4px solid var(--error)",
      }}
    >
      <div className="flex items-center gap-3">
        <AlertTriangle size={20} className="shrink-0" style={{ color: "var(--error)" }} />
        <div>
          <p
            className="text-sm font-bold"
            style={{ color: "var(--error)", fontFamily: "Manrope, sans-serif" }}
          >
            High negative feedback rate today
          </p>
          <p
            className="text-xs mt-0.5"
            style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}
          >
            Negative feedback is currently at {negativeRate}% of total submissions. Action
            recommended.
          </p>
        </div>
      </div>
      
    </div>
  );
}
