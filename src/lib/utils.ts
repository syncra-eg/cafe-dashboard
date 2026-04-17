export function formatEGP(value: number): string {
  return `${value.toLocaleString("en-EG")} EGP`;
}

export function getInitials(name: string | undefined | null): string {
  if (!name) return "?";
  const cleaned = name.trim().split("\n")[0];
  const words = cleaned.split(/\s+/);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

export function getSentimentColor(
  sentiment: "Positive" | "Negative" | "Neutral"
): { bg: string; text: string } {
  switch (sentiment) {
    case "Positive":
      return { bg: "rgba(0, 165, 114, 0.25)", text: "#4edea3" };
    case "Negative":
      return { bg: "rgba(147, 0, 10, 0.35)", text: "#ff4d4d" };
    case "Neutral":
      return { bg: "rgba(34, 42, 61, 0.9)", text: "#bcc9c6" };
  }
}

export function getAvatarColor(name: string | undefined | null): string {
  const colors = [
    "linear-gradient(135deg, #6bd8cb, #29a195)",
    "linear-gradient(135deg, #4edea3, #00a572)",
    "linear-gradient(135deg, #7bd0ff, #29a195)",
    "linear-gradient(135deg, #a78bfa, #6bd8cb)",
    "linear-gradient(135deg, #fb923c, #f472b6)",
    "linear-gradient(135deg, #6bd8cb, #4edea3)",
  ];
  let hash = 0;
  const safe = name ?? "";
  for (let i = 0; i < safe.length; i++) {
    hash = safe.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

export function isArabic(text: string | undefined | null): boolean {
  if (!text) return false;
  return /[\u0600-\u06FF]/.test(text);
}

export function formatTime(time: string): string {
  if (!time) return time;
  const parts = time.split(":");
  if (parts.length < 2) return time;
  const h = parseInt(parts[0], 10);
  const m = parts[1].padStart(2, "0");
  if (isNaN(h)) return time;
  const period = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 || 12;
  return `${hour12}:${m} ${period}`;
}

export function formatHour(hour: string): string {
  const h = parseInt(hour, 10);
  if (isNaN(h)) return hour;
  if (h === 0) return "12 AM";
  if (h < 12) return `${h} AM`;
  if (h === 12) return "12 PM";
  return `${h - 12} PM`;
}

export function formatK(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}
