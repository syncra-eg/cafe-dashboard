"use client";

import { useEffect, useState, useCallback } from "react";
import { AlertCircle, RefreshCw, Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { getFeedback } from "@/lib/api";
import { type Feedback, type FeedbackSummary } from "@/lib/types";
import { useDashboard } from "@/components/DashboardContext";
import WarningBanner from "@/components/feedback/WarningBanner";
import SentimentPills from "@/components/feedback/SentimentPills";
import FeedbackGrid from "@/components/feedback/FeedbackGrid";

type FilterType = "all" | "Positive" | "Neutral" | "Negative";

const PER_PAGE = 6;

export default function FeedbackPage() {
  const [items, setItems] = useState<Feedback[]>([]);
  const [summary, setSummary] = useState<FeedbackSummary | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterType>("all");
  const [page, setPage] = useState(1);

  const { registerRefresh } = useDashboard();

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getFeedback();
      if (res.success) {    
        setItems(res.data);
        setSummary(res.summary);
        setTotalCount(res.count);
      } else {
        setError("API returned an error.");
      }
    } catch {
      setError("Failed to load feedback. Check your connection.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    registerRefresh(fetchData);
  }, [registerRefresh, fetchData]);

  const filtered =
    filter === "all" ? items : items.filter((f) => f.sentiment === filter);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const showWarning = (summary?.negative_rate ?? 0) > 20;

  const filters: { key: FilterType; label: string }[] = [
    { key: "all", label: "All" },
    { key: "Positive", label: "Positive" },
    { key: "Neutral", label: "Neutral" },
    { key: "Negative", label: "Negative" },
  ];

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 p-6">
        <div
          className="rounded-xl p-8 flex flex-col items-center gap-4 max-w-sm text-center"
          style={{ backgroundColor: "var(--surface-container)" }}
        >
          <AlertCircle size={40} style={{ color: "var(--error)" }} />
          <p
            className="font-semibold"
            style={{ fontFamily: "Manrope, sans-serif", color: "var(--on-surface)" }}
          >
            Failed to load data
          </p>
          <p
            className="text-sm"
            style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}
          >
            {error}
          </p>
          <button
            onClick={fetchData}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold"
            style={{
              background: "linear-gradient(135deg, #6bd8cb, #29a195)",
              color: "#0b1326",
              fontFamily: "Inter, sans-serif",
            }}
          >
            <RefreshCw size={14} />
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-5">
      {showWarning && summary && (
        <WarningBanner
          negativeRate={summary.negative_rate}
          onViewCritical={() => {
            setFilter("Negative");
            setPage(1);
          }}
        />
      )}

      {/* Page Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1
            className="text-3xl font-black tracking-tight"
            style={{
              fontFamily: "Manrope, sans-serif",
              color: "var(--on-surface)",
              letterSpacing: "-0.02em",
            }}
          >
            Customer Feedback
          </h1>
          <p
            className="text-sm mt-1"
            style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}
          >
            Real-time analysis of user sentiments across all regions.
          </p>
        </div>
        {summary && (
          <SentimentPills
            positive={summary.positive}
            neutral={summary.neutral}
            negative={summary.negative}
          />
        )}
      </div>

      {/* Filter Tabs */}
      <div
        className="flex items-center gap-1 p-1 rounded-xl w-fit"
        style={{ backgroundColor: "var(--surface-container)" }}
      >
        {filters.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => {
              setFilter(key);
              setPage(1);
            }}
            className="px-4 py-2 rounded-md text-sm font-medium transition-colors"
            style={{
              backgroundColor: filter === key ? "var(--surface-container-highest)" : "transparent",
              color: filter === key ? "var(--primary)" : "var(--on-surface-variant)",
              fontFamily: "Inter, sans-serif",
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Grid */}
      <FeedbackGrid items={paginated} loading={loading} />

      {/* Pagination */}
      {!loading && (
        <div className="flex items-center justify-between pt-1">
          <p
            className="text-sm"
            style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}
          >
            Showing {paginated.length} of {totalCount} feedback entries
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-1.5 rounded-lg transition-colors disabled:opacity-40"
              style={{
                backgroundColor: "var(--surface-container-high)",
                color: "var(--on-surface-variant)",
              }}
            >
              <ChevronLeft size={16} />
            </button>
            {Array.from({ length: Math.min(totalPages, 5) }).map((_, i) => {
              const p = i + 1;
              return (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className="w-8 h-8 rounded-lg text-sm font-medium transition-colors"
                  style={{
                    backgroundColor:
                      page === p ? "var(--primary)" : "var(--surface-container-high)",
                    color: page === p ? "#0b1326" : "var(--on-surface-variant)",
                    fontFamily: "Inter, sans-serif",
                  }}
                >
                  {p}
                </button>
              );
            })}
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="p-1.5 rounded-lg transition-colors disabled:opacity-40"
              style={{
                backgroundColor: "var(--surface-container-high)",
                color: "var(--on-surface-variant)",
              }}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

     
    </div>
  );
}
