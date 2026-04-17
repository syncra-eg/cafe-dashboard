"use client";

import { useEffect, useState, useCallback } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { getOrders, approveOrder } from "@/lib/api";
import { type Order } from "@/lib/types";
import { useDashboard } from "@/components/DashboardContext";
import SummaryBanner from "@/components/orders/SummaryBanner";
import FilterBar from "@/components/orders/FilterBar";
import OrdersTable from "@/components/orders/OrdersTable";
import CriticalApprovals from "@/components/orders/CriticalApprovals";
import WeeklyInsight from "@/components/orders/WeeklyInsight";
import OrderDetailModal from "@/components/orders/OrderDetailModal";

type EffectiveStatus = "PENDING" | "APPROVED" | "REJECTED";

const PER_PAGE = 10;

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [overrides, setOverrides] = useState<Record<number, EffectiveStatus>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const { registerRefresh } = useDashboard();

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getOrders();
      if (res.success) {
        const withRows = res.data.map((o, i) => ({
          ...o,
          row_number: o.row_number ?? i + 1,
        }));
        setOrders(withRows);
        setTotalCount(withRows.length);
        setOverrides({});
      } else {
        setError("API returned an error.");
      }
    } catch {
      setError("Failed to load orders. Check your connection.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    const id = setInterval(fetchData, 30_000);
    return () => clearInterval(id);
  }, [fetchData]);

  useEffect(() => {
    registerRefresh(fetchData);
  }, [registerRefresh, fetchData]);

  function getEffectiveStatus(order: Order): EffectiveStatus {
    if (overrides[order.row_number]) return overrides[order.row_number];
    if (order.is_approved === "TRUE") return "APPROVED";
    if (order.is_approved === "REJECTED") return "REJECTED";
    return "PENDING";
  }

  const filtered = orders
    .filter((o) => {
      if (!search) return true;
      return (
        o.user_name.toLowerCase().includes(search.toLowerCase()) ||
        o.item.toLowerCase().includes(search.toLowerCase())
      );
    })
    .filter((o) => {
      if (!dateFilter) return true;
      return o.date === dateFilter;
    })
    .filter((o) => {
      const status = getEffectiveStatus(o);
      if (statusFilter === "all") return true;
      if (statusFilter === "pending") return status === "PENDING";
      if (statusFilter === "approved") return status === "APPROVED";
      if (statusFilter === "rejected") return status === "REJECTED";
      return true;
    });

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const pendingOrders = orders.filter((o) => getEffectiveStatus(o) === "PENDING");
  const pendingCount = pendingOrders.length;
  const approvedCount = orders.filter((o) => getEffectiveStatus(o) === "APPROVED").length;
  const rejectedCount = orders.filter((o) => getEffectiveStatus(o) === "REJECTED").length;
  const revenuePending = pendingOrders.reduce((s, o) => s + o.total_price, 0);

  async function handleApprove(row_number: number, order_id: string) {
    setOverrides((prev) => ({ ...prev, [row_number]: "APPROVED" }));
    try {
      const res = await approveOrder(order_id, "accept");
      if (!res.success) {
        setOverrides((prev) => {
          const next = { ...prev };
          delete next[row_number];
          return next;
        });
      }
    } catch {
      setOverrides((prev) => {
        const next = { ...prev };
        delete next[row_number];
        return next;
      });
    }
  }

  async function handleReject(row_number: number, order_id: string) {
    setOverrides((prev) => ({ ...prev, [row_number]: "REJECTED" }));
    try {
      const res = await approveOrder(order_id, "reject");
      if (!res.success) {
        setOverrides((prev) => {
          const next = { ...prev };
          delete next[row_number];
          return next;
        });
      }
    } catch {
      setOverrides((prev) => {
        const next = { ...prev };
        delete next[row_number];
        return next;
      });
    }
  }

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
      <SummaryBanner
        totalCount={totalCount}
        pendingCount={pendingCount}
        approvedCount={approvedCount}
        rejectedCount={rejectedCount}
        revenuePending={revenuePending}
        loading={loading}
      />

      <FilterBar
        search={search}
        date={dateFilter}
        status={statusFilter}
        onSearchChange={(v) => { setSearch(v); setPage(1); }}
        onDateChange={(v) => { setDateFilter(v); setPage(1); }}
        onStatusChange={(v: "all" | "pending" | "approved" | "rejected") => {
          setStatusFilter(v);
          setPage(1);
        }}
        onApply={() => setPage(1)}
      />

      <OrdersTable
        orders={paginated}
        overrides={overrides}
        loading={loading}
        currentPage={page}
        totalFiltered={filtered.length}
        perPage={PER_PAGE}
        onApprove={(row_number, order_id) => handleApprove(row_number, order_id)}
        onReject={(row_number, order_id) => handleReject(row_number, order_id)}
        onPrevPage={() => setPage((p) => Math.max(1, p - 1))}
        onNextPage={() => setPage((p) => Math.min(totalPages, p + 1))}
        onRowClick={(order) => setSelectedOrder(order)}
      />

      <div className="grid grid-cols-5 gap-4">
        <div className="col-span-3">
          <CriticalApprovals pendingOrders={pendingOrders} onReview={(order) => setSelectedOrder(order)} />
        </div>
        <div className="col-span-2">
          <WeeklyInsight
            totalCount={totalCount}
            approvedCount={approvedCount}
            pendingCount={pendingCount}
            revenuePending={revenuePending}
          />
        </div>
      </div>

      <OrderDetailModal
        order={selectedOrder}
        overrides={overrides}
        onClose={() => setSelectedOrder(null)}
        onApprove={handleApprove}
        onReject={handleReject}
      />
    </div>
  );
}
