"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingCart, MessageSquare, BarChart2, ClipboardList, Receipt, Settings, HelpCircle } from "lucide-react";

const navLinks = [
  { href: "/orders", label: "Orders", icon: ShoppingCart },
  { href: "/queue", label: "Queue", icon: ClipboardList },
  { href: "/receipts", label: "Receipts", icon: Receipt },
  { href: "/feedback", label: "Feedback", icon: MessageSquare },
  { href: "/analytics", label: "Analytics", icon: BarChart2 },
];


export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      className="flex flex-col h-full w-[220px] shrink-0"
      style={{ backgroundColor: "var(--surface-container-low)" }}
    >
      {/* Logo */}
      <div className="px-5 pt-6 pb-5">
        <div
          className="text-xl font-bold tracking-tight"
          style={{
            fontFamily: "Manrope, sans-serif",
            color: "var(--primary)",
            letterSpacing: "-0.02em",
          }}
        >
          Syncra
        </div>
        <div
          className="text-xs mt-0.5 font-medium tracking-widest uppercase"
          style={{ color: "var(--on-surface-variant)", fontFamily: "Inter, sans-serif" }}
        >
          Business Suite
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 px-3 space-y-1">
        {navLinks.map(({ href, label, icon: Icon }) => {
          const isActive = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors relative group"
              style={{
                backgroundColor: isActive ? "var(--surface-container)" : "transparent",
                color: isActive ? "var(--primary)" : "var(--on-surface-variant)",
                borderLeft: isActive ? "3px solid var(--primary)" : "3px solid transparent",
                fontFamily: "Inter, sans-serif",
                fontSize: "0.875rem",
                fontWeight: isActive ? 600 : 400,
              }}
            >
              <Icon size={16} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

    </aside>
  );
}
