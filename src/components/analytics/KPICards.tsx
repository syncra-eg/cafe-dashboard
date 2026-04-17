import { DollarSign, ShoppingBag, TrendingUp, Users, Star } from "lucide-react";
import { type AnalyticsKPIs } from "@/lib/types";
import { SkeletonCard } from "@/components/Skeleton";

interface KPICardsProps {
  kpis: AnalyticsKPIs | null;
  loading: boolean;
}

export default function KPICards({ kpis, loading }: KPICardsProps) {
  if (loading || !kpis) {
    return (
      <div className="grid grid-cols-5 gap-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  const cards = [
    {
      title: "Total Revenue Today",
      value: `${kpis.total_revenue.toLocaleString()} EGP`,
      badge: "+12.5%",
      badgeBg: "rgba(78, 222, 163, 0.15)",
      badgeColor: "var(--secondary)",
      valueColor: "var(--primary)",
      icon: <DollarSign size={22} />,
    },
    {
      title: "Total Orders",
      value: String(kpis.total_orders),
      badge: "+8%",
      badgeBg: "rgba(78, 222, 163, 0.15)",
      badgeColor: "var(--secondary)",
      icon: <ShoppingBag size={22} />,
    },
    {
      title: "Avg Order Value",
      value: `${kpis.avg_order_value} EGP`,
      icon: <TrendingUp size={22} />,
    },
    {
      title: "Unique Customers",
      value: String(kpis.unique_customers),
      icon: <Users size={22} />,
    },
    {
      title: "Feedback Rate",
      value: `${kpis.feedback_rate}%`,
      valueColor: "var(--on-surface)",
      icon: <Star size={22} style={{ color: "var(--tertiary)" }} />,
    },
  ];

  return (
    <div className="grid grid-cols-5 gap-4">
      {cards.map(({ title, value, badge, badgeBg, badgeColor, valueColor, icon }) => (
        <div
          key={title}
          className="rounded-xl p-5 relative overflow-hidden"
          style={{ backgroundColor: "var(--surface-container)" }}
        >
          {/* Icon */}
          <div
            className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center"
            style={{
              backgroundColor: "var(--surface-container-high)",
              color: "var(--on-surface-variant)",
            }}
          >
            {icon}
          </div>

          <p
            className="text-xs font-medium uppercase tracking-widest mb-2 pr-10"
            style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}
          >
            {title}
          </p>

          {badge && (
            <span
              className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold mb-1"
              style={{ backgroundColor: badgeBg, color: badgeColor, fontFamily: "Inter, sans-serif" }}
            >
              {badge}
            </span>
          )}

          <p
            className="text-2xl font-black tracking-tight"
            style={{
              fontFamily: "Manrope, sans-serif",
              color: valueColor ?? "var(--on-surface)",
              letterSpacing: "-0.02em",
            }}
          >
            {value}
          </p>
        </div>
      ))}
    </div>
  );
}
