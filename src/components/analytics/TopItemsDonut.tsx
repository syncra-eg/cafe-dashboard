"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { isArabic, formatK } from "@/lib/utils";
import Skeleton from "@/components/Skeleton";

const COLORS = ["#6bd8cb", "#4edea3", "#7bd0ff", "#a78bfa", "#fb923c", "#f472b6"];

interface TopItem {
  item: string;
  count: number;
  percentage: number;
}

interface TopItemsDonutProps {
  items: TopItem[];
  loading: boolean;
}

interface CenterLabelProps {
  viewBox?: { cx: number; cy: number };
  total: number;
}

function CenterLabel({ viewBox, total }: CenterLabelProps) {
  if (!viewBox) return null;
  const { cx, cy } = viewBox;
  return (
    <g>
      <text
        x={cx}
        y={cy - 6}
        textAnchor="middle"
        dominantBaseline="middle"
        fill="#e0f2ef"
        fontSize={26}
        fontWeight={800}
        fontFamily="Manrope, sans-serif"
      >
        {formatK(total)}
      </text>
      <text
        x={cx}
        y={cy + 14}
        textAnchor="middle"
        dominantBaseline="middle"
        fill="#bcc9c6"
        fontSize={9}
        fontFamily="Inter, sans-serif"
        letterSpacing={1}
      >
        TOTAL ITEMS
      </text>
    </g>
  );
}

export default function TopItemsDonut({ items, loading }: TopItemsDonutProps) {
  const total = items.reduce((s, i) => s + i.count, 0);

  return (
    <div
      className="rounded-xl p-5"
      style={{ backgroundColor: "var(--surface-container)" }}
    >
      <h3
        className="font-bold text-base mb-4"
        style={{ fontFamily: "Manrope, sans-serif", color: "var(--on-surface)" }}
      >
        Top Items Ordered
      </h3>

      {loading ? (
        <Skeleton className="w-full" style={{ height: 200 }} />
      ) : (
        <>
          <div style={{ position: "relative", height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={items}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  dataKey="count"
                  paddingAngle={2}
                >
                  {items.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                  <CenterLabel total={total} viewBox={undefined} />
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(42, 51, 71, 0.95)",
                    border: "none",
                    borderRadius: "0.5rem",
                    color: "#e0f2ef",
                    fontFamily: "Inter, sans-serif",
                    fontSize: 12,
                  }}
                  formatter={(value: unknown, name: unknown) => [
                    `${value} orders`,
                    String(name),
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Legend */}
          <div className="space-y-2 mt-3">
            {items.map((item, i) => {
              const arabic = isArabic(item.item);
              return (
                <div key={item.item} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: COLORS[i % COLORS.length] }}
                    />
                    <span
                      className="text-xs truncate"
                      dir={arabic ? "rtl" : "ltr"}
                      style={{
                        color: "var(--on-surface-variant)",
                        fontFamily: "Inter, sans-serif",
                      }}
                    >
                      {item.item}
                    </span>
                  </div>
                  <span
                    className="text-xs font-semibold shrink-0"
                    style={{ color: "var(--on-surface)", fontFamily: "Inter, sans-serif" }}
                  >
                    {item.percentage}%
                  </span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
