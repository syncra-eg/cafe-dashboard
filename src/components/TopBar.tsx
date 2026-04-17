"use client";

import { Bell, Calendar, RefreshCw, Search } from "lucide-react";
import { useDashboard } from "./DashboardContext";

export default function TopBar() {
  const { triggerRefresh } = useDashboard();

  return (
    <header
      className="flex items-center gap-3 px-6 py-3 shrink-0"
      style={{
        backgroundColor: "var(--surface)",
        borderBottom: "1px solid rgba(61, 73, 71, 0.2)",
      }}
    >
      {/* Title */}
      <h1
        className="text-lg font-bold tracking-tight mr-1 shrink-0"
        style={{
          fontFamily: "Manrope, sans-serif",
          color: "var(--primary)",
          letterSpacing: "-0.02em",
        }}
      >
        Syncra Dashboard
      </h1>

      {/* Nav Tabs */}
      <nav className="flex items-center gap-1 ml-1">
        <button
          className="px-3 py-1.5 text-sm transition-colors"
          style={{
            color: "var(--on-surface-variant)",
            fontFamily: "Inter, sans-serif",
          }}
        >
          Dashboard Overview
        </button>
        <button
          className="px-3 py-1.5 text-sm font-semibold"
          style={{
            color: "var(--primary)",
            fontFamily: "Inter, sans-serif",
            borderBottom: "2px solid var(--primary)",
          }}
        >
          Reports
        </button>
      </nav>

      <div className="flex-1" />


      {/* Refresh */}
      <button
        onClick={triggerRefresh}
        className="flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-semibold transition-opacity hover:opacity-90"
        style={{
          background: "linear-gradient(135deg, #6bd8cb, #29a195)",
          color: "#0b1326",
          fontFamily: "Inter, sans-serif",
        }}
      >
        <RefreshCw size={13} />
        Refresh
      </button>

      {/* Avatar */}
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
        style={{
          background: "linear-gradient(135deg, #6bd8cb, #29a195)",
          color: "#0b1326",
          fontFamily: "Manrope, sans-serif",
        }}
      >
        AD
      </div>
    </header>
  );
}
