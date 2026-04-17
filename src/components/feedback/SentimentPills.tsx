interface SentimentPillsProps {
  positive: number;
  neutral: number;
  negative: number;
}

export default function SentimentPills({ positive, neutral, negative }: SentimentPillsProps) {
  return (
    <div className="flex items-center gap-3 shrink-0">
      <span
        className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold"
        style={{
          backgroundColor: "rgba(0, 165, 114, 0.2)",
          color: "var(--secondary)",
          fontFamily: "Inter, sans-serif",
        }}
      >
        😊 Positive: {positive}
      </span>
      <span
        className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold"
        style={{
          backgroundColor: "var(--surface-container-high)",
          color: "var(--on-surface-variant)",
          fontFamily: "Inter, sans-serif",
        }}
      >
        😐 Neutral: {neutral}
      </span>
      <span
        className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold"
        style={{
          backgroundColor: "rgba(147, 0, 10, 0.2)",
          color: "var(--error)",
          fontFamily: "Inter, sans-serif",
        }}
      >
        😠 Negative: {negative}
      </span>
    </div>
  );
}
