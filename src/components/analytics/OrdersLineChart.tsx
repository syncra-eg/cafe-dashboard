"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { formatHour } from "@/lib/utils";
import Skeleton from "@/components/Skeleton";

interface DataPoint {
  hour: string;
  count: number;
}

interface OrdersLineChartProps {
  data: DataPoint[];
  loading: boolean;
}

export default function OrdersLineChart({ data, loading }: OrdersLineChartProps) {
  const chartData = data.map((d) => ({ ...d, label: formatHour(d.hour) }));

  return (
    <div
      className="rounded-xl p-5"
      style={{ backgroundColor: "var(--surface-container)" }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3
          className="font-bold text-base"
          style={{ fontFamily: "Manrope, sans-serif", color: "var(--on-surface)" }}
        >
          Orders Over Time
        </h3>
        <span
          className="px-2.5 py-1 rounded-full text-xs font-medium"
          style={{
            backgroundColor: "var(--surface-container-high)",
            color: "var(--on-surface-variant)",
            fontFamily: "Inter, sans-serif",
          }}
        >
          HOURLY
        </span>
      </div>

      {loading ? (
        <Skeleton className="w-full" style={{ height: 260 }} />
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
            <defs>
              <linearGradient id="lineGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6bd8cb" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#6bd8cb" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(61, 73, 71, 0.2)"
              vertical={false}
            />
            <XAxis
              dataKey="label"
              tick={{ fill: "#bcc9c6", fontSize: 11, fontFamily: "Inter, sans-serif" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "#bcc9c6", fontSize: 11, fontFamily: "Inter, sans-serif" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(42, 51, 71, 0.95)",
                border: "none",
                borderRadius: "0.5rem",
                color: "#e0f2ef",
                fontFamily: "Inter, sans-serif",
                fontSize: 12,
                backdropFilter: "blur(12px)",
              }}
              cursor={{ stroke: "rgba(107, 216, 203, 0.15)", strokeWidth: 1 }}
            />
            <Area
              type="monotone"
              dataKey="count"
              stroke="#6bd8cb"
              strokeWidth={2}
              fill="url(#lineGradient)"
              dot={false}
              activeDot={{ r: 4, fill: "#6bd8cb", strokeWidth: 0 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
