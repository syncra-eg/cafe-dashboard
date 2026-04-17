"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { isArabic } from "@/lib/utils";
import Skeleton from "@/components/Skeleton";

interface RevenueData {
  name: string;
  total: number;
}

interface RevenueBarChartProps {
  data: RevenueData[];
  loading: boolean;
}

interface BarLabelProps {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  value?: unknown;
}

function BarLabel({ x = 0, y = 0, width = 0, height = 0, value }: BarLabelProps) {
  return (
    <text
      x={x + width + 8}
      y={y + height / 2}
      fill="#bcc9c6"
      fontSize={11}
      dominantBaseline="middle"
      fontFamily="Inter, sans-serif"
    >
      {Number(value).toLocaleString()} EGP
    </text>
  );
}

interface YAxisTickProps {
  x?: number;
  y?: number;
  payload?: { value: string };
}

function YAxisTick({ x = 0, y = 0, payload }: YAxisTickProps) {
  const name = payload?.value ?? "";
  const arabic = isArabic(name);
  return (
    <text
      x={x}
      y={y}
      dy={4}
      textAnchor="end"
      fill="#bcc9c6"
      fontSize={11}
      fontFamily="Inter, sans-serif"
      direction={arabic ? "rtl" : "ltr"}
    >
      {name}
    </text>
  );
}

export default function RevenueBarChart({ data, loading }: RevenueBarChartProps) {
  return (
    <div
      className="rounded-xl p-5"
      style={{ backgroundColor: "var(--surface-container)" }}
    >
      <h3
        className="font-bold text-base mb-4"
        style={{ fontFamily: "Manrope, sans-serif", color: "var(--on-surface)" }}
      >
        Revenue by Customer
      </h3>

      {loading ? (
        <Skeleton className="w-full" style={{ height: 200 }} />
      ) : (
        <ResponsiveContainer width="100%" height={Math.max(data.length * 50, 160)}>
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 0, right: 100, left: 10, bottom: 0 }}
          >
            <defs>
              <linearGradient id="barGradient" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#29a195" />
                <stop offset="100%" stopColor="#6bd8cb" />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(61, 73, 71, 0.2)"
              horizontal={false}
            />
            <XAxis
              type="number"
              tick={{ fill: "#bcc9c6", fontSize: 11, fontFamily: "Inter, sans-serif" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={120}
              axisLine={false}
              tickLine={false}
              tick={<YAxisTick />}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(42, 51, 71, 0.95)",
                border: "none",
                borderRadius: "0.5rem",
                color: "#e0f2ef",
                fontFamily: "Inter, sans-serif",
                fontSize: 12,
              }}
              formatter={(value: unknown) => [
                `${Number(value).toLocaleString()} EGP`,
                "Revenue",
              ]}
              cursor={{ fill: "rgba(107, 216, 203, 0.05)" }}
            />
            <Bar
              dataKey="total"
              radius={[0, 4, 4, 0]}
              label={<BarLabel />}
            >
              {data.map((_, index) => (
                <Cell key={`bar-${index}`} fill="url(#barGradient)" />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
