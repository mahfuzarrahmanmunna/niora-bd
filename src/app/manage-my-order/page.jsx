"use client";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Package,
  Eye,
  Search,
  RefreshCw,
  ChevronDown,
  ArrowLeft,
  ArrowRight,
  Loader2,
  AlertCircle,
  Boxes,
  CheckCircle2,
  Truck,
  Clock,
  XCircle,
  ShoppingBag,
} from "lucide-react";

// ============ HELPERS ============
const cn = (...classes) => classes.filter(Boolean).join(" ");
const formatPrice = (val) =>
  typeof val === "string" ? parseFloat(val).toFixed(2) : (val || 0).toFixed(2);

const STATUS_CONFIG = {
  pending:        { label: "Pending",        color: "bg-amber-50 text-amber-700 border-amber-200",        icon: Clock },
  processing:     { label: "Processing",     color: "bg-blue-50 text-blue-700 border-blue-200",           icon: Loader2 },
  shipped:        { label: "Shipped",        color: "bg-purple-50 text-purple-700 border-purple-200",     icon: Truck },
  delivered:      { label: "Delivered",      color: "bg-emerald-50 text-emerald-700 border-emerald-200",  icon: CheckCircle2 },
  cancelled:      { label: "Cancelled",      color: "bg-rose-50 text-rose-700 border-rose-200",           icon: XCircle },
};

const PAYMENT_CONFIG = {
  paid:    { label: "Paid",    color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  pending: { label: "Pending", color: "bg-amber-50 text-amber-700 border-amber-200" },
  failed:  { label: "Failed",  color: "bg-rose-50 text-rose-700 border-rose-200" },
};

const getStatus = (status) =>
  STATUS_CONFIG[status] || { label: status || "Unknown", color: "bg-stone-50 text-stone-700 border-stone-200", icon: Package };

const getPayment = (status) =>
  PAYMENT_CONFIG[status] || { label: status || "Unknown", color: "bg-stone-50 text-stone-700 border-stone-200" };

const formatDate = (dateString) => {
  if (!dateString) return "—";
  return new Date(dateString).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

// ============ STATS CARD ============
const StatCard = ({ icon: Icon, label, value, accent }) => (
  <div className="bg-white border border-stone-200 p-4 md:p-5 flex items-center gap-3">
    <div className={cn(
      "flex h-10 w-10 md:h-11 md:w-11 items-center justify-center flex-shrink-0",
      accent || "bg-amber-50 text-amber-700 border border-amber-200"
    )}>
      <Icon className="h-4 w-4 md:h-5 md:w-5" />
    </div>
    <div className="min-w-0">
      <p className="text-[10px] uppercase tracking-[0.25em] text-stone-500 mb-1">{label}</p>
      <p className="text-base md:text-lg font-semibold text-stone-900 tabular-nums">{value}</p>
    </div>
  </div>
);

// ============ EMPTY STATE ============
const EmptyState = ({ onShop, hasFilters }) => (
  <div className="text-center py-16 px-6">
    <div className="w-20 h-20 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center mx-auto mb-6">
      <Package className="h-9 w-9 text-amber-400/60" />
    </div>
    <h3 className="text-lg font-semibold text-stone-900 mb-2">
      {hasFilters ? "No orders match your filters" : "No orders yet"}
    </h3>
    <p className="text-sm text-stone-500 mb-8 max-w-sm mx-auto">
      {hasFilters
        ? "Try adjusting your search or status filter."
        : "When you place your first order, it'll appear here."}
    </p>
    {!hasFilters && (
      <button
        onClick={onShop}
        className="inline-flex items-center gap-2 px-6 py-3 bg-amber-500 text-stone-900 text-xs font-semibold uppercase tracking-[0.2em] hover:bg-amber-400 transition-colors"
      >
        Start Shopping
        <ArrowRight className="h-4 w-4" />
      </button>
    )}
  </div>
);

// ============ MAIN COMPONENT ============
const ManageMyOrderPage = () => {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const router = useRouter();
  const hasFetchedRef = useRef(false);

  // -------- Get userId from localStorage --------
  const getUserId = useCallback(() => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("userId") || "guest-user";
  }, []);

  // -------- Fetch orders --------
  const fetchOrders = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setIsRefreshing(true);
      else setIsLoading(true);
      setError(null);

      const userId = getUserId();
      const res = await fetch(`/api/orders?userId=${encodeURIComponent(userId)}`);

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || `Failed to fetch orders: ${res.status}`);
      }

      const data = await res.json();
      if (data.success) {
        setOrders(data.data || []);
      } else {
        throw new Error(data.message || "Failed to fetch orders");
      }
    } catch (err) {
      console.error("Error fetching orders:", err);
      setError(err.message);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [getUserId]);

  useEffect(() => {
    if (hasFetchedRef.current) return;
    hasFetchedRef.current = true;
    fetchOrders();
  }, [fetchOrders]);

  // -------- Derived: filtered orders --------
  const filteredOrders = useMemo(() => {
    let result = [...orders];
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      result = result.filter(
        (order) =>
          order._id?.toLowerCase().includes(q) ||
          order.items?.some((item) => item.name?.toLowerCase().includes(q))
      );
    }
    if (statusFilter !== "all") {
      result = result.filter((order) => order.status === statusFilter);
    }
    return result;
  }, [orders, searchTerm, statusFilter]);

  // -------- Stats --------
  const stats = useMemo(() => {
    const total = orders.length;
    const delivered = orders.filter((o) => o.status === "delivered").length;
    const inTransit = orders.filter((o) => ["processing", "shipped"].includes(o.status)).length;
    const pending = orders.filter((o) => o.status === "pending").length;
    return { total, delivered, inTransit, pending };
  }, [orders]);

  const handleRefresh = () => {
    fetchOrders(true);
  };

  const statusOptions = ["all", "pending", "processing", "shipped", "delivered", "cancelled"];

  // ============ LOADING ============
  if (isLoading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-10 w-10 animate-spin text-amber-500 mx-auto" />
          <p className="mt-4 text-[10px] uppercase tracking-[0.25em] text-stone-500">Loading orders...</p>
        </div>
      </div>
    );
  }

  // ============ ERROR ============
  if (error) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-stone-200 p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="h-7 w-7 text-rose-600" />
          </div>
          <p className="text-[10px] uppercase tracking-[0.25em] text-rose-700 mb-2">Error</p>
          <h3 className="text-lg font-semibold text-stone-900 mb-2">Couldn't load orders</h3>
          <p className="text-sm text-stone-500 mb-6">{error}</p>
          <button
            onClick={handleRefresh}
            className="inline-flex items-center gap-2 px-6 py-3 bg-stone-900 text-white text-xs font-semibold uppercase tracking-[0.2em] hover:bg-amber-500 hover:text-stone-900 transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // ============ RENDER ============
  return (
    <div className="min-h-screen bg-stone-50">
      {/* ====== DARK GOLD BANNER ====== */}
      <div className="relative bg-[#0c0904] pt-20 md:pt-24 overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              "radial-gradient(circle at 20% 30%, rgba(217, 168, 79, 0.15), transparent 50%), radial-gradient(circle at 80% 70%, rgba(180, 130, 50, 0.1), transparent 55%)",
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 z-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-6 md:pb-10">
          {/* Breadcrumb */}
          <ol className="flex items-center gap-2 text-[10px] md:text-[11px] uppercase tracking-[0.2em] md:tracking-[0.25em] text-amber-300/60 mb-6 md:mb-8">
            <li>
              <button onClick={() => router.push("/")} className="hover:text-amber-200 transition-colors">
                Home
              </button>
            </li>
            <li className="text-amber-300/30">/</li>
            <li className="text-amber-200">My Orders</li>
          </ol>

          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] md:text-[11px] uppercase tracking-[0.25em] md:tracking-[0.3em] text-amber-400 mb-2">
                Order History
              </p>
              <h1 className="text-3xl md:text-5xl font-semibold uppercase tracking-tight text-white">
                My Orders<span className="text-amber-400">.</span>
              </h1>
            </div>
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="hidden md:inline-flex items-center gap-2 px-5 py-3 border border-amber-700/40 text-amber-100 text-xs font-semibold uppercase tracking-[0.2em] hover:border-amber-400 hover:text-amber-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex-shrink-0"
            >
              <RefreshCw className={cn("h-4 w-4", isRefreshing && "animate-spin")} />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* ====== STATS ====== */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 -mt-4 md:-mt-6 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          <StatCard icon={Boxes} label="Total Orders" value={stats.total} />
          <StatCard icon={Clock} label="Pending" value={stats.pending} accent="bg-amber-50 text-amber-700 border border-amber-200" />
          <StatCard icon={Truck} label="In Transit" value={stats.inTransit} accent="bg-blue-50 text-blue-700 border border-blue-200" />
          <StatCard icon={CheckCircle2} label="Delivered" value={stats.delivered} accent="bg-emerald-50 text-emerald-700 border border-emerald-200" />
        </div>
      </div>

      {/* ====== MAIN CONTENT ====== */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 md:py-10">
        {/* Toolbar */}
        <div className="bg-white border border-stone-200 overflow-hidden">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 px-4 md:px-6 py-4 border-b border-stone-200 bg-stone-50/50">
            <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-stone-900">Orders</h2>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search by order ID or product..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full sm:w-64 pl-10 pr-3 py-2.5 bg-white border border-stone-200 rounded-none text-sm focus:outline-none focus:border-amber-500"
                />
              </div>
              <button
                onClick={() => setShowFilters((v) => !v)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-stone-300 text-stone-700 text-xs font-semibold uppercase tracking-[0.15em] hover:bg-stone-100 transition-colors"
              >
                Filters
                <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", showFilters && "rotate-180")} />
              </button>
              <button
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="md:hidden inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-stone-300 text-stone-700 text-xs font-semibold uppercase tracking-[0.15em] hover:bg-stone-100 disabled:opacity-50"
              >
                <RefreshCw className={cn("h-3.5 w-3.5", isRefreshing && "animate-spin")} />
                Refresh
              </button>
            </div>
          </div>

          {/* Filter chips (collapsible) */}
          {showFilters && (
            <div className="px-4 md:px-6 py-4 border-b border-stone-200 bg-stone-50/30">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] uppercase tracking-[0.2em] text-stone-500 font-medium mr-2">
                  Status:
                </span>
                {statusOptions.map((status) => {
                  const isActive = statusFilter === status;
                  const config = status !== "all" ? getStatus(status) : null;
                  return (
                    <button
                      key={status}
                      onClick={() => setStatusFilter(status)}
                      className={cn(
                        "inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider border transition-all",
                        isActive
                          ? "bg-stone-900 text-white border-stone-900"
                          : "bg-white text-stone-600 border-stone-200 hover:border-stone-400"
                      )}
                    >
                      {config?.icon && <config.icon className="h-3 w-3" />}
                      {status}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Orders list */}
          {filteredOrders.length === 0 ? (
            <EmptyState
              onShop={() => router.push("/")}
              hasFilters={Boolean(searchTerm || statusFilter !== "all")}
            />
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="min-w-full divide-y divide-stone-200">
                  <thead className="bg-stone-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-500">Order</th>
                      <th className="px-6 py-3 text-left text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-500">Date</th>
                      <th className="px-6 py-3 text-left text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-500">Items</th>
                      <th className="px-6 py-3 text-left text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-500">Total</th>
                      <th className="px-6 py-3 text-left text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-500">Status</th>
                      <th className="px-6 py-3 text-left text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-500">Payment</th>
                      <th className="px-6 py-3 text-right text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-500">Action</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-stone-200">
                    {filteredOrders.map((order) => {
                      const status = getStatus(order.status);
                      const payment = getPayment(order.paymentStatus);
                      const StatusIcon = status.icon;
                      const firstItem = order.items?.[0];
                      const itemCount = order.items?.reduce((sum, i) => sum + (i.quantity || 1), 0) || 0;
                      return (
                        <tr key={order._id} className="hover:bg-amber-50/30 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-semibold text-stone-900 tabular-nums">
                              #{order._id?.substring(0, 8)?.toUpperCase()}
                            </div>
                            <div className="text-[10px] text-stone-400 uppercase tracking-wider">
                              {itemCount} {itemCount === 1 ? "unit" : "units"}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-stone-700">{formatDate(order.createdAt)}</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              {firstItem?.imageUrl && (
                                <div className="h-10 w-10 flex-shrink-0 bg-stone-100 border border-stone-200 overflow-hidden">
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img src={firstItem.imageUrl} alt={firstItem.name} className="h-full w-full object-cover" />
                                </div>
                              )}
                              <div className="min-w-0">
                                <div className="text-xs font-medium text-stone-900 truncate max-w-[180px]">
                                  {firstItem?.name || "—"}
                                </div>
                                {order.items?.length > 1 && (
                                  <div className="text-[10px] text-stone-400 uppercase tracking-wider">
                                    +{order.items.length - 1} more
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-semibold text-stone-900 tabular-nums">
                              ৳{formatPrice(order.totalPrice)}
                            </div>
                            {order.shippingCost > 0 && (
                              <div className="text-[10px] text-stone-400 uppercase tracking-wider">
                                incl. shipping
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={cn(
                              "inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider border",
                              status.color
                            )}>
                              <StatusIcon className="h-3 w-3" />
                              {status.label}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={cn(
                              "inline-flex items-center px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider border",
                              payment.color
                            )}>
                              {payment.label}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            <button
                              onClick={() => router.push(`/manage-my-order/${order._id}`)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-stone-700 hover:text-amber-700 hover:bg-amber-50 transition-colors"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              View
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="md:hidden divide-y divide-stone-200">
                {filteredOrders.map((order) => {
                  const status = getStatus(order.status);
                  const payment = getPayment(order.paymentStatus);
                  const StatusIcon = status.icon;
                  const firstItem = order.items?.[0];
                  const itemCount = order.items?.reduce((sum, i) => sum + (i.quantity || 1), 0) || 0;
                  return (
                    <div
                      key={order._id}
                      onClick={() => router.push(`/manage-my-order/${order._id}`)}
                      className="p-4 active:bg-amber-50/50 transition-colors cursor-pointer"
                    >
                      {/* Top row: order id + status */}
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-stone-900 tabular-nums">
                            #{order._id?.substring(0, 8)?.toUpperCase()}
                          </div>
                          <div className="text-[10px] text-stone-400 uppercase tracking-wider mt-0.5">
                            {formatDate(order.createdAt)}
                          </div>
                        </div>
                        <span className={cn(
                          "inline-flex items-center gap-1 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider border flex-shrink-0",
                          status.color
                        )}>
                          <StatusIcon className="h-2.5 w-2.5" />
                          {status.label}
                        </span>
                      </div>

                      {/* Middle: item preview */}
                      <div className="flex items-center gap-3 mb-3">
                        {firstItem?.imageUrl ? (
                          <div className="h-12 w-12 flex-shrink-0 bg-stone-100 border border-stone-200 overflow-hidden">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={firstItem.imageUrl} alt={firstItem.name} className="h-full w-full object-cover" />
                          </div>
                        ) : (
                          <div className="h-12 w-12 flex-shrink-0 bg-stone-100 border border-stone-200 flex items-center justify-center">
                            <ShoppingBag className="h-4 w-4 text-stone-400" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-medium text-stone-900 line-clamp-1">{firstItem?.name || "—"}</div>
                          <div className="text-[10px] text-stone-400 uppercase tracking-wider mt-0.5">
                            {itemCount} {itemCount === 1 ? "unit" : "units"}
                            {order.items?.length > 1 && ` · ${order.items.length} products`}
                          </div>
                        </div>
                      </div>

                      {/* Bottom: total + payment */}
                      <div className="flex items-center justify-between gap-2 pt-3 border-t border-stone-100">
                        <span className={cn(
                          "inline-flex items-center px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider border",
                          payment.color
                        )}>
                          {payment.label}
                        </span>
                        <div className="text-right">
                          <div className="text-[9px] uppercase tracking-wider text-stone-400">Total</div>
                          <div className="text-sm font-semibold text-stone-900 tabular-nums">
                            ৳{formatPrice(order.totalPrice)}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Bottom helper text */}
        {filteredOrders.length > 0 && (
          <p className="text-center text-[10px] uppercase tracking-[0.2em] text-stone-400 mt-6">
            Showing {filteredOrders.length} of {orders.length} orders
          </p>
        )}
      </div>
    </div>
  );
};

export default ManageMyOrderPage;