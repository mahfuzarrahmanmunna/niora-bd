// src/app/dashboard/page.js
"use client";
import React, { useState, useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts";
import {
  Users,
  Package,
  ShoppingBag,
  DollarSign,
  TrendingUp,
  Plus,
  ArrowRight,
  Eye,
  Loader2,
  AlertCircle,
  Crown,
  Sparkles,
  Calendar,
  Clock,
  CheckCircle2,
  Truck,
  XCircle,
  Activity,
  Award,
  RefreshCw,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Check } from "lucide-react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

// ============ HELPERS ============
const formatCurrency = (amount) => {
  const num =
    typeof amount === "string" ? parseFloat(amount) : amount || 0;
  return `৳${num.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const formatDate = (dateString) => {
  if (!dateString) return "—";
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const getMonthName = (dateString) => {
  if (!dateString) return "Unknown";
  return new Date(dateString).toLocaleString("default", { month: "short" });
};

// ============ STATUS CONFIG ============
const STATUS_CONFIG = {
  pending: {
    label: "Pending",
    icon: Clock,
    badge: "bg-amber-100 text-amber-800 border-amber-200",
  },
  confirmed: {
    label: "Confirmed",
    icon: Check,
    badge: "bg-blue-100 text-blue-800 border-blue-200",
  },
  shipped: {
    label: "Shipped",
    icon: Truck,
    badge: "bg-purple-100 text-purple-800 border-purple-200",
  },
  delivered: {
    label: "Delivered",
    icon: CheckCircle2,
    badge: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  cancelled: {
    label: "Cancelled",
    icon: XCircle,
    badge: "bg-rose-100 text-rose-800 border-rose-200",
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

// ============ STAT CARD ============
const StatCard = ({ stat, index }) => {
  const Icon = stat.icon;
  return (
    <div
      data-stat
      className="bg-white border border-stone-200 p-4 md:p-6 relative overflow-hidden group hover:shadow-lg hover:shadow-stone-200/50 transition-all duration-300"
    >
      {/* Hover accent line */}
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-amber-500 to-amber-300 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      <div className="flex items-start justify-between mb-3">
        <div
          className={`flex h-9 w-9 md:h-11 md:w-11 items-center justify-center border ${stat.color}`}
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
      <p className="text-xl md:text-3xl font-semibold text-stone-900 tabular-nums mb-3">
        {stat.value}
      </p>
      <Link
        href={stat.href}
        className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.2em] font-semibold text-amber-700 hover:text-amber-900 transition-colors group/link"
      >
        {stat.linkLabel}
        <ArrowRight className="h-3 w-3 transition-transform group-hover/link:translate-x-0.5" />
      </Link>
    </div>
  );
};

// ============ MAIN COMPONENT ============
const DashboardPage = () => {
  const { data: session } = useSession();
  const router = useRouter();

  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const pageRef = useRef(null);

  // ---------- Fetch all data ----------
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);

        const [usersRes, productsRes, ordersRes] = await Promise.all([
          fetch("/api/users"),
          fetch("/api/products"),
          fetch("/api/manage-my-order"),
        ]);

        if (!usersRes.ok || !productsRes.ok || !ordersRes.ok) {
          throw new Error("Failed to fetch dashboard data");
        }

        const usersData = await usersRes.json();
        const productsData = await productsRes.json();
        const ordersData = await ordersRes.json();

        setUsers(usersData.data || []);
        setProducts(productsData.data || []);
        setOrders(ordersData.data || []);

        setIsLoading(false);
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
        setError(err.message);
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  // ---------- Derived stats ----------
  const dashboardData = useMemo(() => {
    const totalUsers = users.length;
    const totalProducts = products.length;
    const totalOrders = orders.length;

    const totalRevenue = orders.reduce((sum, order) => {
      const amount = order.totalPrice || order.totalAmount || 0;
      return sum + (typeof amount === "string" ? parseFloat(amount) : amount);
    }, 0);

    const recentOrders = [...orders]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5)
      .map((order) => ({
        id: order._id,
        customer:
          order.shippingAddress?.name ||
          (order.userId ? `Guest (${order.userId.slice(-4)})` : "Guest"),
        date: formatDate(order.createdAt),
        amount: order.totalPrice || order.totalAmount || 0,
        status: order.status || "pending",
      }));

    // Top products
    const productStats = {};
    orders.forEach((order) => {
      if (order.items && Array.isArray(order.items)) {
        order.items.forEach((item) => {
          const name = item.name || "Unknown Product";
          if (!productStats[name]) {
            productStats[name] = { sales: 0, revenue: 0 };
          }
          productStats[name].sales += item.quantity || 0;
          const price =
            typeof item.price === "string"
              ? parseFloat(item.price)
              : item.price || 0;
          productStats[name].revenue += price * (item.quantity || 0);
        });
      }
    });

    const topProducts = Object.entries(productStats)
      .map(([name, stats]) => ({ id: name, name, ...stats }))
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 5);

    // Monthly sales (last 6 months)
    const monthKeys = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];
    const salesByMonth = {};
    monthKeys.forEach((m) => (salesByMonth[m] = 0));

    orders.forEach((order) => {
      const month = getMonthName(order.createdAt);
      if (salesByMonth[month] !== undefined) {
        const amount = order.totalPrice || order.totalAmount || 0;
        salesByMonth[month] +=
          typeof amount === "string" ? parseFloat(amount) : amount;
      }
    });

    const currentMonthIndex = new Date().getMonth();
    const monthlySales = [];
    for (let i = 5; i >= 0; i--) {
      const idx = (currentMonthIndex - i + 12) % 12;
      const monthName = monthKeys[idx];
      monthlySales.push({
        month: monthName,
        sales: salesByMonth[monthName] || 0,
      });
    }

    // User growth
    const usersByMonth = {};
    monthKeys.forEach((m) => (usersByMonth[m] = 0));

    users.forEach((user) => {
      const month = getMonthName(user.createdAt);
      if (usersByMonth[month] !== undefined) {
        usersByMonth[month]++;
      }
    });

    const userGrowth = [];
    for (let i = 5; i >= 0; i--) {
      const idx = (currentMonthIndex - i + 12) % 12;
      const monthName = monthKeys[idx];
      userGrowth.push({ month: monthName, users: usersByMonth[monthName] });
    }

    return {
      totalUsers,
      totalProducts,
      totalOrders,
      totalRevenue,
      recentOrders,
      topProducts,
      monthlySales,
      userGrowth,
    };
  }, [users, products, orders]);

  // ---------- Entrance animations ----------
  useEffect(() => {
    if (isLoading || !pageRef.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from("[data-header]", { y: 20, opacity: 0, duration: 0.6 })
        .from(
          "[data-stat]",
          { y: 30, opacity: 0, duration: 0.6, stagger: 0.08 },
          "-=0.3"
        )
        .from("[data-chart]", { y: 30, opacity: 0, duration: 0.7, stagger: 0.1 }, "-=0.3")
        .from(
          "[data-section]",
          { y: 30, opacity: 0, duration: 0.6, stagger: 0.1 },
          "-=0.4"
        )
        .from(
          "[data-row]",
          { y: 15, opacity: 0, duration: 0.4, stagger: 0.04 },
          "-=0.3"
        )
        .from("[data-quick-actions]", { y: 20, opacity: 0, duration: 0.6 }, "-=0.3");
    }, pageRef);
    return () => ctx.revert();
  }, [isLoading]);

  // ---------- Stat cards config ----------
  const stats = [
    {
      label: "Total Users",
      value: dashboardData.totalUsers,
      icon: Users,
      color: "bg-blue-50 text-blue-700 border-blue-200",
      trend: "All users",
      href: "/dashboard/users",
      linkLabel: "View Users",
    },
    {
      label: "Total Products",
      value: dashboardData.totalProducts,
      icon: Package,
      color: "bg-indigo-50 text-indigo-700 border-indigo-200",
      trend: "In catalog",
      href: "/dashboard/manage-products",
      linkLabel: "View Products",
    },
    {
      label: "Total Orders",
      value: dashboardData.totalOrders,
      icon: ShoppingBag,
      color: "bg-emerald-50 text-emerald-700 border-emerald-200",
      trend: "All time",
      href: "/dashboard/manage-order",
      linkLabel: "View Orders",
    },
    {
      label: "Total Revenue",
      value: formatCurrency(dashboardData.totalRevenue),
      icon: DollarSign,
      color: "bg-amber-50 text-amber-700 border-amber-200",
      trend: "Net total",
      href: "/dashboard/analytics",
      linkLabel: "View Analytics",
    },
  ];

  // ---------- Chart colors ----------
  const CHART_COLORS = ["#f59e0b", "#d9a84f", "#b88632", "#8b5e1f", "#5c3e0a"];

  // ---------- Loading ----------
  if (isLoading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-10 w-10 animate-spin text-amber-500 mx-auto mb-4" />
          <p className="text-[11px] uppercase tracking-[0.25em] text-stone-500">
            Loading Dashboard
          </p>
        </div>
      </div>
    );
  }

  // ---------- Error ----------
  if (error) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4">
        <div className="text-center py-12 px-6 max-w-md">
          <div className="w-20 h-20 rounded-full bg-rose-50 flex items-center justify-center mb-6 border border-rose-200">
            <AlertCircle className="w-9 h-9 text-rose-600" />
          </div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-rose-700 mb-2">
            Error
          </p>
          <h3 className="text-xl font-medium text-stone-900 mb-3">
            Failed to Load
          </h3>
          <p className="text-stone-500 mb-8 text-sm">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 px-6 py-3 bg-stone-900 text-white text-xs font-semibold uppercase tracking-widest hover:bg-amber-500 hover:text-stone-900 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </button>
        </div>
      </div>
    );
  }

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
              <p className="text-[10px] md:text-[11px] uppercase tracking-[0.25em] md:tracking-[0.3em] text-amber-400 mb-2 flex items-center gap-2">
                <Crown className="h-3.5 w-3.5" />
                Admin Dashboard
              </p>
              <h1 className="text-3xl md:text-5xl font-semibold uppercase tracking-tight text-white mb-2">
                Welcome Back<span className="text-amber-400">.</span>
              </h1>
              <p className="text-sm md:text-base text-amber-100/60 max-w-2xl">
                Hello, {session?.user?.name || "Admin"}. Here's what's happening
                with your store today.
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] uppercase tracking-[0.25em] text-amber-300/60 mb-1 flex items-center gap-1.5 justify-end">
                <Calendar className="h-3 w-3" />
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
          {stats.map((stat, i) => (
            <StatCard key={i} stat={stat} index={i} />
          ))}
        </div>

        {/* ===== CHARTS ===== */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Monthly Sales */}
          <div
            data-chart
            className="bg-white border border-stone-200 p-5 md:p-6"
          >
            <div className="flex items-center justify-between mb-5">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <div className="flex h-8 w-8 items-center justify-center bg-amber-50 text-amber-700 border border-amber-200">
                    <TrendingUp className="h-4 w-4" />
                  </div>
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-stone-900">
                    Monthly Sales
                  </h3>
                </div>
                <p className="text-xs text-stone-500 ml-10">Last 6 months</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] uppercase tracking-widest text-stone-400">
                  Total
                </p>
                <p className="text-sm font-semibold text-stone-900 tabular-nums">
                  {formatCurrency(
                    dashboardData.monthlySales.reduce((sum, m) => sum + m.sales, 0)
                  )}
                </p>
              </div>
            </div>
            <div className="h-64 md:h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dashboardData.monthlySales}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5f5f4" />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#a8a29e", fontSize: 11, fontWeight: 600 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#a8a29e", fontSize: 11 }}
                    tickFormatter={(v) => `৳${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(245, 158, 11, 0.05)" }}
                    contentStyle={{
                      borderRadius: 0,
                      border: "1px solid #e7e5e4",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                      fontSize: "12px",
                      padding: "8px 12px",
                    }}
                    labelStyle={{ color: "#1c1917", fontWeight: 600 }}
                    formatter={(value) => [formatCurrency(value), "Sales"]}
                  />
                  <Bar dataKey="sales" radius={[4, 4, 0, 0]} maxBarSize={48}>
                    {dashboardData.monthlySales.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill="#f59e0b" />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* User Growth */}
          <div
            data-chart
            className="bg-white border border-stone-200 p-5 md:p-6"
          >
            <div className="flex items-center justify-between mb-5">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <div className="flex h-8 w-8 items-center justify-center bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <Users className="h-4 w-4" />
                  </div>
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-stone-900">
                    User Growth
                  </h3>
                </div>
                <p className="text-xs text-stone-500 ml-10">New signups per month</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] uppercase tracking-widest text-stone-400">
                  Total
                </p>
                <p className="text-sm font-semibold text-stone-900 tabular-nums">
                  {dashboardData.userGrowth.reduce((sum, m) => sum + m.users, 0)} users
                </p>
              </div>
            </div>
            <div className="h-64 md:h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dashboardData.userGrowth}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5f5f4" />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#a8a29e", fontSize: 11, fontWeight: 600 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#a8a29e", fontSize: 11 }}
                    allowDecimals={false}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(16, 185, 129, 0.05)" }}
                    contentStyle={{
                      borderRadius: 0,
                      border: "1px solid #e7e5e4",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                      fontSize: "12px",
                      padding: "8px 12px",
                    }}
                    labelStyle={{ color: "#1c1917", fontWeight: 600 }}
                    formatter={(value) => [`${value} users`, "New"]}
                  />
                  <Bar dataKey="users" radius={[4, 4, 0, 0]} maxBarSize={48}>
                    {dashboardData.userGrowth.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill="#10b981" />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* ===== RECENT ORDERS + TOP PRODUCTS ===== */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Recent Orders */}
          <div
            data-section
            className="bg-white border border-stone-200 overflow-hidden"
          >
            <div className="px-5 md:px-6 py-4 md:py-5 border-b border-stone-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center bg-amber-50 text-amber-700 border border-amber-200">
                  <ShoppingBag className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-stone-900">
                    Recent Orders
                  </h3>
                  <p className="text-[10px] uppercase tracking-wider text-stone-400 mt-0.5">
                    Latest from customers
                  </p>
                </div>
              </div>
              <Link
                href="/dashboard/manage-order"
                className="inline-flex items-center gap-1 text-[10px] uppercase tracking-widest font-semibold text-amber-700 hover:text-amber-900 transition-colors group"
              >
                View All
                <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>

            {dashboardData.recentOrders.length > 0 ? (
              <div className="divide-y divide-stone-100">
                {dashboardData.recentOrders.map((order) => (
                  <Link
                    key={order.id}
                    href={`/dashboard/manage-order/${order.id}`}
                    data-row
                    className="flex items-center gap-3 md:gap-4 p-4 md:px-6 hover:bg-stone-50/50 transition-colors group"
                  >
                    <div className="flex h-9 w-9 items-center justify-center bg-stone-100 text-stone-600 border border-stone-200 flex-shrink-0">
                      <span className="text-[10px] font-mono font-bold tabular-nums">
                        #{order.id.slice(-3).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-stone-900 truncate">
                        {order.customer}
                      </p>
                      <p className="text-[10px] uppercase tracking-wider text-stone-400 mt-0.5">
                        {order.date}
                      </p>
                    </div>
                    <div className="flex-shrink-0 text-right">
                      <p className="text-sm font-semibold text-stone-900 tabular-nums">
                        {formatCurrency(order.amount)}
                      </p>
                      <div className="mt-1 flex justify-end">
                        <StatusBadge status={order.status} />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="p-10 text-center">
                <div className="w-14 h-14 rounded-full bg-stone-100 flex items-center justify-center mx-auto mb-4">
                  <ShoppingBag className="h-6 w-6 text-stone-400" />
                </div>
                <p className="text-sm text-stone-500">
                  No recent orders yet.
                </p>
              </div>
            )}
          </div>

          {/* Top Products */}
          <div
            data-section
            className="bg-white border border-stone-200 overflow-hidden"
          >
            <div className="px-5 md:px-6 py-4 md:py-5 border-b border-stone-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center bg-amber-50 text-amber-700 border border-amber-200">
                  <Award className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-stone-900">
                    Top Products
                  </h3>
                  <p className="text-[10px] uppercase tracking-wider text-stone-400 mt-0.5">
                    Best sellers this period
                  </p>
                </div>
              </div>
              <Link
                href="/dashboard/manage-products"
                className="inline-flex items-center gap-1 text-[10px] uppercase tracking-widest font-semibold text-amber-700 hover:text-amber-900 transition-colors group"
              >
                View All
                <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>

            {dashboardData.topProducts.length > 0 ? (
              <div className="divide-y divide-stone-100">
                {dashboardData.topProducts.map((product, index) => (
                  <div
                    key={index}
                    data-row
                    className="flex items-center gap-3 md:gap-4 p-4 md:px-6 hover:bg-stone-50/50 transition-colors"
                  >
                    <div
                      className={`flex h-9 w-9 items-center justify-center flex-shrink-0 border ${
                        index === 0
                          ? "bg-amber-50 text-amber-700 border-amber-200"
                          : "bg-stone-100 text-stone-600 border-stone-200"
                      }`}
                    >
                      {index === 0 ? (
                        <Crown className="h-4 w-4" />
                      ) : (
                        <span className="text-[10px] font-mono font-bold tabular-nums">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p
                        className="text-sm font-medium text-stone-900 truncate"
                        title={product.name}
                      >
                        {product.name}
                      </p>
                      <p className="text-[10px] uppercase tracking-wider text-stone-400 mt-0.5">
                        {product.sales} units sold
                      </p>
                    </div>
                    <div className="flex-shrink-0 text-right">
                      <p className="text-sm font-semibold text-stone-900 tabular-nums">
                        {formatCurrency(product.revenue)}
                      </p>
                      <p className="text-[10px] uppercase tracking-wider text-stone-400 mt-0.5">
                        Revenue
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-10 text-center">
                <div className="w-14 h-14 rounded-full bg-stone-100 flex items-center justify-center mx-auto mb-4">
                  <Package className="h-6 w-6 text-stone-400" />
                </div>
                <p className="text-sm text-stone-500">
                  No sales data yet.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* ===== QUICK ACTIONS ===== */}
        <div
          data-quick-actions
          className="bg-white border border-stone-200 overflow-hidden"
        >
          <div className="px-5 md:px-6 py-4 md:py-5 border-b border-stone-200">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center bg-amber-50 text-amber-700 border border-amber-200">
                <Activity className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-stone-900">
                  Quick Actions
                </h3>
                <p className="text-[10px] uppercase tracking-wider text-stone-400 mt-0.5">
                  Common tasks
                </p>
              </div>
            </div>
          </div>
          <div className="p-5 md:p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                {
                  href: "/dashboard/add-product",
                  icon: Plus,
                  label: "Add Product",
                  color: "bg-amber-50 text-amber-700 border-amber-200",
                },
                {
                  href: "/dashboard/manage-products",
                  icon: Package,
                  label: "Manage Products",
                  color: "bg-indigo-50 text-indigo-700 border-indigo-200",
                },
                {
                  href: "/dashboard/manage-order",
                  icon: ShoppingBag,
                  label: "View Orders",
                  color: "bg-emerald-50 text-emerald-700 border-emerald-200",
                },
                {
                  href: "/dashboard/users",
                  icon: Users,
                  label: "Manage Users",
                  color: "bg-blue-50 text-blue-700 border-blue-200",
                },
              ].map((action, i) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={i}
                    href={action.href}
                    className="group flex flex-col items-center justify-center p-4 md:p-5 border border-stone-200 hover:border-amber-300 hover:shadow-md hover:shadow-stone-200/50 transition-all duration-300"
                  >
                    <div
                      className={`flex h-10 w-10 items-center justify-center border ${action.color} mb-3 group-hover:scale-110 transition-transform duration-300`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="text-[10px] md:text-[11px] uppercase tracking-[0.2em] font-semibold text-stone-900 text-center">
                      {action.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        {/* ===== BRAND FOOTER ===== */}
        <div className="mt-12 text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-stone-400 flex items-center justify-center gap-2">
            <Sparkles className="h-3 w-3 text-amber-500" />
            MR Imperial — Admin Dashboard
          </p>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;