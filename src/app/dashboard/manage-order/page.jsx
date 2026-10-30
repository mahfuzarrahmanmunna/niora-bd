"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Search,
  Filter,
  Loader2,
  X,
  Eye,
  Package,
  TrendingUp,
  Clock,
  CheckCircle2,
  Truck,
  AlertCircle,
  User,
  Phone,
  MapPin,
  Mail,
  CreditCard,
  Calendar,
  ArrowLeft,
  ArrowRight,
  ShoppingBag,
  DollarSign,
  Check,
  XCircle,
  RotateCcw,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

// Helper for formatting currency (BDT)
const formatCurrency = (amount) => {
  const num = typeof amount === "string" ? parseFloat(amount) : amount || 0;
  return `৳${num.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const formatDate = (dateString) => {
  if (!dateString) return "—";
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const formatDateTime = (dateString) => {
  if (!dateString) return "—";
  return new Date(dateString).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

// ============ STATUS CONFIG ============
const STATUS_CONFIG = {
  pending: {
    label: "Pending",
    icon: Clock,
    badge: "bg-amber-100 text-amber-800 border-amber-200",
    dot: "bg-amber-500",
    text: "text-amber-700",
  },
  confirmed: {
    label: "Confirmed",
    icon: Check,
    badge: "bg-blue-100 text-blue-800 border-blue-200",
    dot: "bg-blue-500",
    text: "text-blue-700",
  },
  shipped: {
    label: "Shipped",
    icon: Truck,
    badge: "bg-purple-100 text-purple-800 border-purple-200",
    dot: "bg-purple-500",
    text: "text-purple-700",
  },
  delivered: {
    label: "Delivered",
    icon: CheckCircle2,
    badge: "bg-emerald-100 text-emerald-800 border-emerald-200",
    dot: "bg-emerald-500",
    text: "text-emerald-700",
  },
  cancelled: {
    label: "Cancelled",
    icon: XCircle,
    badge: "bg-rose-100 text-rose-800 border-rose-200",
    dot: "bg-rose-500",
    text: "text-rose-700",
  },
};

const StatusBadge = ({ status }) => {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  const Icon = config.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider border ${config.badge}`}
    >
      <Icon className="h-3 w-3" />
      {config.label}
    </span>
  );
};

export default function AdminManageOrders() {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [updating, setUpdating] = useState(false);

  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const pageRef = useRef(null);
  const modalRef = useRef(null);

  // ---------- Fetch all orders ----------
  useEffect(() => {
    fetchOrders();
  }, []);

  // ---------- Apply filters ----------
  useEffect(() => {
    let result = [...orders];

    if (statusFilter !== "all") {
      result = result.filter((order) => order.status === statusFilter);
    }

    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      result = result.filter(
        (order) =>
          (order._id && order._id.toLowerCase().includes(lowerQuery)) ||
          (order.userId && order.userId.toLowerCase().includes(lowerQuery)) ||
          (order.shippingAddress?.name &&
            order.shippingAddress.name.toLowerCase().includes(lowerQuery)) ||
          (order.shippingAddress?.phone &&
            order.shippingAddress.phone.includes(lowerQuery))
      );
    }

    setFilteredOrders(result);
  }, [orders, statusFilter, searchQuery]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/manage-my-order");
      const json = await res.json();

      if (json.success) {
        setOrders(json.data);
      } else {
        console.error("Failed to fetch:", json.message);
      }
    } catch (err) {
      console.error("Error fetching orders:", err);
    } finally {
      setLoading(false);
    }
  };

  // ---------- Entrance animations ----------
  useEffect(() => {
    if (loading || !pageRef.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from("[data-header]", { y: 20, opacity: 0, duration: 0.6 })
        .from(
          "[data-stat]",
          { y: 30, opacity: 0, duration: 0.6, stagger: 0.08 },
          "-=0.3"
        )
        .from("[data-toolbar]", { y: 20, opacity: 0, duration: 0.5 }, "-=0.3")
        .from(
          "[data-table-row]",
          { y: 20, opacity: 0, duration: 0.4, stagger: 0.04 },
          "-=0.2"
        );
    }, pageRef);
    return () => ctx.revert();
  }, [loading]);

  // ---------- Modal animation ----------
  useEffect(() => {
    if (!isModalOpen || !modalRef.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from("[data-modal-overlay]", { opacity: 0, duration: 0.3 })
        .from(
          "[data-modal-panel]",
          { y: 40, opacity: 0, duration: 0.5 },
          "-=0.2"
        )
        .from(
          "[data-modal-section]",
          { y: 20, opacity: 0, duration: 0.5, stagger: 0.1 },
          "-=0.3"
        );
    }, modalRef);
    return () => ctx.revert();
  }, [isModalOpen]);

  // ---------- Body scroll lock ----------
  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isModalOpen]);

  // ---------- Handlers ----------
  const handleViewDetails = async (orderId) => {
    const existing = orders.find((o) => o._id === orderId || o.id === orderId);
    if (existing && existing.items) {
      setSelectedOrder(existing);
      setIsModalOpen(true);
      return;
    }

    try {
      const res = await fetch(`/api/manage-my-order/${orderId}`);
      const json = await res.json();
      if (json.success) {
        setSelectedOrder(json.data);
        setIsModalOpen(true);
      }
    } catch (err) {
      console.error("Failed to load order details", err);
    }
  };

  const updateOrderStatus = async (newStatus) => {
    if (!selectedOrder) return;

    const config = STATUS_CONFIG[newStatus];
    const confirmMessage = `Mark this order as ${config.label}?`;

    if (!window.confirm(confirmMessage)) return;

    setUpdating(true);
    try {
      const res = await fetch(
        `/api/manage-my-order/${selectedOrder._id || selectedOrder.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        const responseText = await res.text();
        throw new Error(
          responseText || `Server returned an unexpected response (${res.status})`
        );
      }

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || `Server error (${res.status})`);
      }

      if (json.success) {
        const updatedOrders = orders.map((o) =>
          o._id === selectedOrder._id || o.id === selectedOrder.id
            ? { ...o, status: newStatus, updatedAt: new Date() }
            : o
        );
        setOrders(updatedOrders);
        setSelectedOrder({ ...selectedOrder, status: newStatus });
      } else {
        throw new Error(json.message || "Failed to update order status");
      }
    } catch (err) {
      console.error(err);
      alert(err.message || "Error updating order");
    } finally {
      setUpdating(false);
    }
  };

  // ---------- Stats ----------
  const totalRevenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((acc, curr) => acc + (curr.totalPrice || 0), 0);

  const pendingCount = orders.filter((o) => o.status === "pending").length;
  const deliveredCount = orders.filter((o) => o.status === "delivered").length;

  const stats = [
    {
      label: "Total Revenue",
      value: formatCurrency(totalRevenue),
      icon: DollarSign,
      color: "amber",
      trend: "+12.5%",
    },
    {
      label: "Pending Orders",
      value: pendingCount,
      icon: Clock,
      color: "blue",
      trend: `${pendingCount} active`,
    },
    {
      label: "Delivered",
      value: deliveredCount,
      icon: CheckCircle2,
      color: "emerald",
      trend: `${orders.length > 0 ? Math.round((deliveredCount / orders.length) * 100) : 0}% rate`,
    },
    {
      label: "Total Orders",
      value: orders.length,
      icon: Package,
      color: "stone",
      trend: "All time",
    },
  ];

  // ---------- Render ----------
  return (
    <div ref={pageRef} className="min-h-screen bg-stone-50">
      {/* ====== DARK GOLD HEADER ====== */}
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

        <div
          data-header
          className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-8 md:pb-12"
        >
          <div className="flex items-end justify-between gap-4 flex-wrap">
            <div>
              <p className="text-[10px] md:text-[11px] uppercase tracking-[0.25em] md:tracking-[0.3em] text-amber-400 mb-2">
                Admin Dashboard
              </p>
              <h1 className="text-3xl md:text-5xl font-semibold uppercase tracking-tight text-white">
                Order Management<span className="text-amber-400">.</span>
              </h1>
            </div>
            <div className="text-right">
              <p className="text-[10px] uppercase tracking-[0.25em] text-amber-300/60 mb-1">
                Today
              </p>
              <p className="text-sm text-amber-100 font-medium">
                {new Date().toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ====== MAIN CONTENT ====== */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 md:py-12 -mt-4">
        {/* ===== STATS GRID ===== */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-5 mb-8">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            const colorMap = {
              amber: "bg-amber-50 text-amber-700 border-amber-200",
              blue: "bg-blue-50 text-blue-700 border-blue-200",
              emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
              stone: "bg-stone-100 text-stone-700 border-stone-200",
            };
            return (
              <div
                key={i}
                data-stat
                className="bg-white border border-stone-200 p-4 md:p-6 relative overflow-hidden group hover:shadow-lg hover:shadow-stone-200/50 transition-all duration-300"
              >
                <div className="flex items-start justify-between mb-3">
                  <div
                    className={`flex h-9 w-9 md:h-11 md:w-11 items-center justify-center border ${colorMap[stat.color]}`}
                  >
                    <Icon className="h-4 w-4 md:h-5 md:w-5" />
                  </div>
                  <span className="text-[9px] md:text-[10px] uppercase tracking-wider text-stone-400 font-medium">
                    {stat.trend}
                  </span>
                </div>
                <p className="text-[10px] md:text-[11px] uppercase tracking-[0.2em] text-stone-500 mb-1">
                  {stat.label}
                </p>
                <p className="text-xl md:text-3xl font-semibold text-stone-900 tabular-nums">
                  {stat.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* ===== FILTERS + TABLE CARD ===== */}
        <div data-toolbar className="bg-white border border-stone-200">
          {/* Toolbar */}
          <div className="p-4 md:p-5 border-b border-stone-200 flex flex-col md:flex-row md:items-center gap-3 md:gap-4">
            <div className="flex items-center gap-2 flex-1">
              <Filter className="h-4 w-4 text-stone-400 flex-shrink-0" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-stone-50 border border-stone-200 rounded-none px-3 py-2 text-sm focus:outline-none focus:border-amber-500 cursor-pointer min-w-[140px]"
              >
                <option value="all">All Orders</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div className="relative flex-1 md:max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search ID, name, phone..."
                className="w-full pl-10 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-none focus:outline-none focus:border-amber-500 text-sm placeholder-stone-400"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="text-[10px] uppercase tracking-widest text-stone-500 md:ml-auto">
              {filteredOrders.length} of {orders.length} orders
            </div>
          </div>

          {/* Table / Loading / Empty */}
          {loading ? (
            <div className="p-12 md:p-16 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-amber-500 mx-auto mb-4" />
              <p className="text-[11px] uppercase tracking-[0.25em] text-stone-500">
                Loading Orders
              </p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="p-12 md:p-16 text-center">
              <div className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center mx-auto mb-5">
                <Package className="h-7 w-7 text-stone-400" />
              </div>
              <h3 className="text-lg font-medium text-stone-900 mb-2">
                No orders found
              </h3>
              <p className="text-sm text-stone-500 mb-6 max-w-sm mx-auto">
                {searchQuery || statusFilter !== "all"
                  ? "Try adjusting your filters or search query."
                  : "Orders will appear here once customers start placing them."}
              </p>
              {(searchQuery || statusFilter !== "all") && (
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setStatusFilter("all");
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-stone-900 text-white text-xs font-semibold uppercase tracking-widest hover:bg-amber-500 hover:text-stone-900 transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="min-w-full divide-y divide-stone-200">
                  <thead className="bg-stone-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-500">
                        Order ID
                      </th>
                      <th className="px-6 py-4 text-left text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-500">
                        Customer
                      </th>
                      <th className="px-6 py-4 text-left text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-500">
                        Date
                      </th>
                      <th className="px-6 py-4 text-left text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-500">
                        Total
                      </th>
                      <th className="px-6 py-4 text-left text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-500">
                        Status
                      </th>
                      <th className="px-6 py-4 text-right text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-500">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-stone-100">
                    {filteredOrders.map((order) => (
                      <tr
                        key={order._id}
                        data-table-row
                        className="hover:bg-stone-50/50 transition-colors"
                      >
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-mono font-semibold text-stone-900">
                          #{order._id ? order._id.substring(0, 8) : "N/A"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-stone-900">
                            {order.shippingAddress?.name || "Guest Customer"}
                          </div>
                          <div className="text-xs text-stone-500">
                            {order.shippingAddress?.phone || "No phone"}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-stone-600">
                          {formatDate(order.createdAt)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-stone-900 tabular-nums">
                          {formatCurrency(order.totalPrice)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <StatusBadge status={order.status} />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <button
                            onClick={() =>
                              handleViewDetails(order._id || order.id)
                            }
                            className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-widest font-semibold text-stone-700 hover:text-amber-700 transition-colors group"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Manage
                            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="md:hidden divide-y divide-stone-100">
                {filteredOrders.map((order) => (
                  <div
                    key={order._id}
                    data-table-row
                    className="p-4 hover:bg-stone-50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="min-w-0">
                        <p className="text-xs font-mono font-semibold text-stone-900 mb-0.5">
                          #{order._id ? order._id.substring(0, 8) : "N/A"}
                        </p>
                        <p className="text-sm font-medium text-stone-900 truncate">
                          {order.shippingAddress?.name || "Guest Customer"}
                        </p>
                        <p className="text-xs text-stone-500">
                          {formatDate(order.createdAt)}
                        </p>
                      </div>
                      <StatusBadge status={order.status} />
                    </div>
                    <div className="flex items-center justify-between gap-3 pt-3 border-t border-stone-100">
                      <span className="text-sm font-semibold text-stone-900 tabular-nums">
                        {formatCurrency(order.totalPrice)}
                      </span>
                      <button
                        onClick={() =>
                          handleViewDetails(order._id || order.id)
                        }
                        className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-widest font-semibold text-amber-700"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Manage
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* ====== ORDER DETAIL MODAL ====== */}
      {isModalOpen && selectedOrder && (
        <div
          ref={modalRef}
          data-modal-overlay
          className="fixed inset-0 z-[80] bg-stone-950/70 backdrop-blur-sm flex items-center justify-center p-3 md:p-6"
          onClick={(e) => e.target === e.currentTarget && setIsModalOpen(false)}
        >
          <div
            data-modal-panel
            className="bg-white w-full max-w-5xl max-h-[94vh] overflow-hidden flex flex-col shadow-2xl"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 md:p-6 border-b border-stone-200 bg-stone-50">
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-[0.25em] text-amber-700 mb-1">
                  Order Details
                </p>
                <h2 className="text-xl md:text-2xl font-semibold text-stone-900 truncate">
                  #{selectedOrder._id?.substring(0, 16)}
                  {selectedOrder._id?.length > 16 ? "..." : ""}
                </h2>
                <p className="text-xs text-stone-500 mt-1">
                  Placed on {formatDateTime(selectedOrder.createdAt)}
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full text-stone-500 hover:bg-stone-200 hover:text-stone-900 transition-colors flex-shrink-0"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-5 md:p-8">
              {/* Status banner */}
              <div
                data-modal-section
                className="mb-6 md:mb-8 flex items-center justify-between p-4 bg-stone-50 border border-stone-200"
              >
                <div className="flex items-center gap-3">
                  <div className="text-[10px] uppercase tracking-[0.25em] text-stone-500">
                    Current Status
                  </div>
                  <StatusBadge status={selectedOrder.status} />
                </div>
                <div className="text-[10px] uppercase tracking-widest text-stone-400">
                  Updated{" "}
                  {formatDateTime(selectedOrder.updatedAt || selectedOrder.createdAt)}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
                {/* ===== LEFT: Order Items + Summary ===== */}
                <div className="lg:col-span-2 space-y-6">
                  <div data-modal-section>
                    <div className="flex items-center gap-2 mb-4">
                      <div className="flex h-8 w-8 items-center justify-center bg-amber-50 text-amber-700 border border-amber-200">
                        <ShoppingBag className="h-4 w-4" />
                      </div>
                      <h3 className="text-sm font-semibold uppercase tracking-wider text-stone-900">
                        Order Items
                      </h3>
                    </div>

                    <div className="bg-white border border-stone-200 divide-y divide-stone-100">
                      {selectedOrder.items?.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-3 md:gap-4 p-3 md:p-4"
                        >
                          <div className="relative w-14 h-14 md:w-16 md:h-16 bg-stone-100 overflow-hidden flex-shrink-0 border border-stone-200">
                            <img
                              src={
                                item.imageUrl ||
                                "https://via.placeholder.com/60"
                              }
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute -top-1 -right-1 bg-stone-900 text-white text-[9px] font-semibold w-5 h-5 rounded-full flex items-center justify-center tabular-nums">
                              {item.quantity}
                            </div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-medium text-stone-900 line-clamp-1">
                              {item.name}
                            </h4>
                            <p className="text-[10px] uppercase tracking-wider text-stone-500 mt-0.5">
                              {formatCurrency(item.price)} each
                            </p>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className="text-sm font-semibold text-stone-900 tabular-nums">
                              {formatCurrency(item.price * item.quantity)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Totals */}
                    <div className="mt-4 bg-stone-50 border border-stone-200 p-4 md:p-5">
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-stone-600">Subtotal</span>
                          <span className="text-stone-900 font-medium tabular-nums">
                            {formatCurrency(selectedOrder.totalPrice)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-stone-600">Shipping</span>
                          <span className="text-stone-900 font-medium tabular-nums">
                            {formatCurrency(selectedOrder.shippingCost || 0)}
                          </span>
                        </div>
                        <div className="flex justify-between items-baseline pt-3 border-t border-stone-200 mt-3">
                          <span className="text-[11px] uppercase tracking-[0.2em] font-semibold text-stone-900">
                            Total
                          </span>
                          <span className="text-xl font-semibold text-stone-900 tabular-nums">
                            {formatCurrency(selectedOrder.totalPrice)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ===== RIGHT: Customer + Shipping + Actions ===== */}
                <div className="space-y-6">
                  {/* Customer info */}
                  <div data-modal-section>
                    <div className="flex items-center gap-2 mb-4">
                      <div className="flex h-8 w-8 items-center justify-center bg-amber-50 text-amber-700 border border-amber-200">
                        <User className="h-4 w-4" />
                      </div>
                      <h3 className="text-sm font-semibold uppercase tracking-wider text-stone-900">
                        Customer
                      </h3>
                    </div>
                    <div className="bg-white border border-stone-200 p-4 space-y-3 text-sm">
                      <div className="flex items-center gap-2.5">
                        <User className="h-3.5 w-3.5 text-stone-400 flex-shrink-0" />
                        <span className="text-stone-700 font-medium">
                          {selectedOrder.shippingAddress?.name ||
                            "Guest Customer"}
                        </span>
                      </div>
                      {selectedOrder.shippingAddress?.phone && (
                        <a
                          href={`tel:${selectedOrder.shippingAddress.phone}`}
                          className="flex items-center gap-2.5 text-stone-700 hover:text-amber-700 transition-colors"
                        >
                          <Phone className="h-3.5 w-3.5 text-stone-400 flex-shrink-0" />
                          {selectedOrder.shippingAddress.phone}
                        </a>
                      )}
                      {selectedOrder.shippingAddress?.email && (
                        <a
                          href={`mailto:${selectedOrder.shippingAddress.email}`}
                          className="flex items-center gap-2.5 text-stone-700 hover:text-amber-700 transition-colors truncate"
                        >
                          <Mail className="h-3.5 w-3.5 text-stone-400 flex-shrink-0" />
                          <span className="truncate">
                            {selectedOrder.shippingAddress.email}
                          </span>
                        </a>
                      )}
                      {selectedOrder.paymentMethod && (
                        <div className="flex items-center gap-2.5 text-stone-700">
                          <CreditCard className="h-3.5 w-3.5 text-stone-400 flex-shrink-0" />
                          <span className="uppercase text-xs tracking-wider">
                            {selectedOrder.paymentMethod}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Shipping address */}
                  <div data-modal-section>
                    <div className="flex items-center gap-2 mb-4">
                      <div className="flex h-8 w-8 items-center justify-center bg-amber-50 text-amber-700 border border-amber-200">
                        <MapPin className="h-4 w-4" />
                      </div>
                      <h3 className="text-sm font-semibold uppercase tracking-wider text-stone-900">
                        Shipping Address
                      </h3>
                    </div>
                    <div className="bg-white border border-stone-200 p-4">
                      {selectedOrder.shippingAddress ? (
                        <div className="text-sm text-stone-700 space-y-1.5">
                          <p className="font-semibold text-stone-900">
                            {selectedOrder.shippingAddress.fullName ||
                              selectedOrder.shippingAddress.name ||
                              "Unknown Name"}
                          </p>
                          <p>{selectedOrder.shippingAddress.address || "—"}</p>
                          <p className="text-stone-600">
                            {[
                              selectedOrder.shippingAddress.city,
                              selectedOrder.shippingAddress.zipCode,
                              selectedOrder.shippingAddress.country,
                            ]
                              .filter(Boolean)
                              .join(", ")}
                          </p>
                        </div>
                      ) : (
                        <p className="text-sm text-stone-400 italic">
                          No shipping address available.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Order actions */}
                  <div data-modal-section>
                    <div className="flex items-center gap-2 mb-4">
                      <div className="flex h-8 w-8 items-center justify-center bg-amber-50 text-amber-700 border border-amber-200">
                        <Package className="h-4 w-4" />
                      </div>
                      <h3 className="text-sm font-semibold uppercase tracking-wider text-stone-900">
                        Manage Order
                      </h3>
                    </div>

                    <div className="space-y-2">
                      {selectedOrder.status === "pending" && (
                        <button
                          onClick={() => updateOrderStatus("confirmed")}
                          disabled={updating}
                          className="w-full inline-flex items-center justify-center gap-2 py-3 bg-blue-600 text-white text-[11px] font-semibold uppercase tracking-[0.2em] hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                          {updating ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Check className="h-4 w-4" />
                          )}
                          Confirm Order
                        </button>
                      )}

                      {selectedOrder.status === "confirmed" && (
                        <button
                          onClick={() => updateOrderStatus("shipped")}
                          disabled={updating}
                          className="w-full inline-flex items-center justify-center gap-2 py-3 bg-purple-600 text-white text-[11px] font-semibold uppercase tracking-[0.2em] hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                          {updating ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Truck className="h-4 w-4" />
                          )}
                          Mark as Shipped
                        </button>
                      )}

                      {selectedOrder.status === "shipped" && (
                        <button
                          onClick={() => updateOrderStatus("delivered")}
                          disabled={updating}
                          className="w-full inline-flex items-center justify-center gap-2 py-3 bg-emerald-600 text-white text-[11px] font-semibold uppercase tracking-[0.2em] hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                          {updating ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <CheckCircle2 className="h-4 w-4" />
                          )}
                          Mark as Delivered
                        </button>
                      )}

                      {selectedOrder.status !== "cancelled" &&
                        selectedOrder.status !== "delivered" && (
                          <button
                            onClick={() => updateOrderStatus("cancelled")}
                            disabled={updating}
                            className="w-full inline-flex items-center justify-center gap-2 py-3 bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-semibold uppercase tracking-[0.2em] hover:bg-rose-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          >
                            <XCircle className="h-4 w-4" />
                            Cancel Order
                          </button>
                        )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}