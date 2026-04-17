import { type Feedback } from "@/lib/types";
import FeedbackCard from "./FeedbackCard";
import { SkeletonFeedbackCard } from "@/components/Skeleton";

interface FeedbackGridProps {
  items: Feedback[];
  loading: boolean;
}

export default function FeedbackGrid({ items, loading }: FeedbackGridProps) {
  if (loading) {
    return (
      <div className="columns-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonFeedbackCard key={i} />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center"
          style={{ backgroundColor: "var(--surface-container)" }}
        >
          <span className="text-3xl">💬</span>
        </div>
        <p
          className="font-semibold"
          style={{ fontFamily: "Manrope, sans-serif", color: "var(--on-surface-variant)" }}
        >
          No feedback found
        </p>
      </div>
    );
  }

  return (
    <div className="columns-3 gap-4">
      {items.map((fb, i) => (
        <FeedbackCard key={`${fb.user_name}-${i}`} feedback={fb} />
      ))}
    </div>
  );
}
