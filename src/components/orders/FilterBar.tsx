import { Search } from "lucide-react";

interface FilterBarProps {
  search: string;
  date: string;
  status: "all" | "pending" | "approved" | "rejected";
  onSearchChange: (v: string) => void;
  onDateChange: (v: string) => void;
  onStatusChange: (v: "all" | "pending" | "approved" | "rejected") => void;
  onApply: () => void;
}

export default function FilterBar({
  search,
  date,
  status,
  onSearchChange,
  onDateChange,
  onStatusChange,
  onApply,
}: FilterBarProps) {
  return (
    <div
      className="rounded-xl p-4"
      style={{ backgroundColor: "var(--surface-container)" }}
    >
      <p
        className="text-xs font-medium uppercase tracking-widest mb-3"
        style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}
      >
        Filter by User
      </p>
      <div className="flex items-end gap-3 flex-wrap">
        {/* Search */}
        <div className="flex-1 min-w-[180px]">
          <div
            className="flex items-center gap-2 px-3 py-2 rounded-lg transition-all"
            style={{
              backgroundColor: "var(--surface-container-highest)",
              outline: "1px solid transparent",
            }}
            onFocus={() => {}}
          >
            <Search size={13} style={{ color: "var(--on-surface-variant)" }} />
            <input
              type="text"
              placeholder="Search customer name..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              className="bg-transparent outline-none text-sm flex-1"
              style={{
                color: "var(--on-surface)",
                fontFamily: "Inter, sans-serif",
              }}
            />
          </div>
        </div>

        {/* Date */}
        <div className="flex flex-col gap-1">
          <span
            className="text-xs uppercase tracking-widest font-medium"
            style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}
          >
            Order Date
          </span>
          <input
            type="date"
            value={date}
            onChange={(e) => onDateChange(e.target.value)}
            className="px-3 py-2 rounded-lg text-sm outline-none"
            style={{
              backgroundColor: "var(--surface-container-highest)",
              color: "var(--on-surface-variant)",
              fontFamily: "Inter, sans-serif",
              colorScheme: "dark",
            }}
          />
        </div>

        {/* Status */}
        <div className="flex flex-col gap-1">
          <span
            className="text-xs uppercase tracking-widest font-medium"
            style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}
          >
            Status
          </span>
          <select
            value={status}
            onChange={(e) => onStatusChange(e.target.value as "all" | "pending" | "approved" | "rejected")}
            className="px-3 py-2 rounded-lg text-sm outline-none cursor-pointer"
            style={{
              backgroundColor: "var(--surface-container-highest)",
              color: "var(--on-surface)",
              fontFamily: "Inter, sans-serif",
              colorScheme: "dark",
            }}
          >
            <option value="all">All Orders</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {/* Apply */}
        <button
          onClick={onApply}
          className="px-5 py-2 rounded-lg text-sm font-semibold transition-opacity hover:opacity-90"
          style={{
            background: "linear-gradient(135deg, #6bd8cb, #29a195)",
            color: "#0b1326",
            fontFamily: "Inter, sans-serif",
          }}
        >
          Apply Filters
        </button>
      </div>
    </div>
  );
}
