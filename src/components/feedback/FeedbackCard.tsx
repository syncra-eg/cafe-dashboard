import { Calendar, Clock } from "lucide-react";
import { type Feedback } from "@/lib/types";
import { getInitials, getSentimentColor, getAvatarColor, isArabic } from "@/lib/utils";

interface FeedbackCardProps {
  feedback: Feedback;
}

export default function FeedbackCard({ feedback }: FeedbackCardProps) {
  const sentiment = getSentimentColor(feedback.sentiment);
  const initials = getInitials(feedback.user_name);
  const avatarGradient = getAvatarColor(feedback.user_name);
  const arabicName = isArabic(feedback.user_name);
  const arabicText = isArabic(feedback.feedback_text);

  return (
    <div
      className="rounded-xl p-5 flex flex-col gap-3 break-inside-avoid mb-4"
      style={{ backgroundColor: "var(--surface-container)" }}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
            style={{ background: avatarGradient, color: "#0b1326", fontFamily: "Inter, sans-serif" }}
          >
            {initials}
          </div>
          <div>
            <p
              className="font-bold text-sm"
              style={{
                fontFamily: "Manrope, sans-serif",
                color: "var(--on-surface)",
                direction: arabicName ? "rtl" : "ltr",
              }}
            >
              {feedback.user_name}
            </p>
          </div>
        </div>
        <span
          className="px-2.5 py-0.5 rounded-full text-xs font-semibold shrink-0"
          style={{
            backgroundColor: sentiment.bg,
            color: sentiment.text,
            fontFamily: "Inter, sans-serif",
            fontSize: "0.7rem",
            fontWeight: 600,
          }}
        >
          {feedback.sentiment.toUpperCase()}
        </span>
      </div>

      {/* Text */}
      <p
        className="text-sm leading-relaxed line-clamp-4"
        style={{
          color: "var(--on-surface)",
          fontFamily: "Inter, sans-serif",
          direction: arabicText ? "rtl" : "ltr",
          textAlign: arabicText ? "right" : "left",
        }}
      >
        {feedback.feedback_text}
      </p>

      {/* Footer */}
      <div
        className="flex items-center gap-4 pt-1"
        style={{ borderTop: "1px solid rgba(61, 73, 71, 0.2)" }}
      >
        <span
          className="flex items-center gap-1"
          style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif", fontSize: "0.75rem" }}
        >
          <Calendar size={11} />
          {feedback.date}
        </span>
        <span
          className="flex items-center gap-1"
          style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif", fontSize: "0.75rem" }}
        >
          <Clock size={11} />
          {feedback.time}
        </span>
      </div>
    </div>
  );
}
