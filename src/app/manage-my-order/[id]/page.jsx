"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  CreditCard,
  Truck,
  Package,
  Loader2,
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  XCircle,
  ShoppingBag,
  Phone,
  Mail,
  Home,
  User,
  Shield,
  Lock,
  ChevronRight,
  Printer,
  RotateCcw,
} from "lucide-react";

// ============ HELPERS ============
const cn = (...classes) => classes.filter(Boolean).join(" ");
const formatPrice = (val) =>
  typeof val === "string" ? parseFloat(val).toFixed(2) : (val || 0).toFixed(2);

// ============ STATUS CONFIG ============
const STATUS_CONFIG = {
  pending:    { label: "Pending",    color: "bg-amber-50 text-amber-700 border-amber-200",       icon: Clock,         step: 0 },
  processing: { label: "Processing", color: "bg-blue-50 text-blue-700 border-blue-200",          icon: Loader2,       step: 1 },
  shipped:    { label: "Shipped",    color: "bg-purple-50 text-purple-700 border-purple-200",    icon: Truck,         step: 2 },
  delivered:  { label: "Delivered",  color: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: CheckCircle2,  step: 3 },
  cancelled:  { label: "Cancelled",  color: "bg-rose-50 text-rose-700 border-rose-200",           icon: XCircle,       step: -1 },
};

const PAYMENT_CONFIG = {
  paid:    { label: "Paid",    color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  pending: { label: "Pending", color: "bg-amber-50 text-amber-700 border-amber-200" },
  failed:  { label: "Failed",  color: "bg-rose-50 text-rose-700 border-rose-200" },
};

const getStatus = (status) =>
  STATUS_CONFIG[status] || { label: status || "Unknown", color: "bg-stone-50 text-stone-700 border-stone-200", icon: Package, step: -1 };

const getPayment = (status) =>
  PAYMENT_CONFIG[status] || { label: status || "Unknown", color: "bg-stone-50 text-stone-700 border-stone-200" };

const formatDate = (dateString) => {
  if (!dateString) return "—";
  return new Date(dateString).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const formatDateTime = (dateString) => {
  if (!dateString) return "—";
  return new Date(dateString).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

// ============ ORDER TIMELINE (visual stepper) ============
const ORDER_STEPS = [
  { key: "pending",    label: "Ordered",      icon: Check },
  { key: "processing", label: "Processing",   icon: Package },
  { key: "shipped",    label: "Shipped",      icon: Truck },
  { key: "delivered",  label: "Delivered",    icon: CheckCircle2 },
];

function OrderTimeline({ currentStatus }) {
  const config = getStatus(currentStatus);
  const isCancelled = currentStatus === "cancelled";
  const currentStep = config.step;

  if (isCancelled) {
    return (
      <div className="bg-rose-50 border border-rose-200 px-5 py-4 flex items-center gap-3">
        <XCircle className="h-5 w-5 text-rose-600 flex-shrink-0" />
        <div>
          <p className="text-[10px] uppercase tracking-[0.25em] text-rose-700 font-semibold">
            Order Cancelled
          </p>
          <p className="text-xs text-rose-600 mt-0.5">
            This order has been cancelled and will not be fulfilled.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-stone-200 p-5 md:p-6">
      <p className="text-[10px] uppercase tracking-[0.25em] text-amber-700 font-semibold mb-4">
        Order Progress
      </p>
      <div className="flex items-center">
        {ORDER_STEPS.map((step, i) => {
          const isComplete = currentStep >= i;
          const isCurrent = currentStep === i;
          const StepIcon = step.icon;
          const isLast = i === ORDER_STEPS.length - 1;
          return (
            <div key={step.key} className={cn("flex items-center", !isLast && "flex-1")}>
              <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
                <div
                  className={cn(
                    "flex h-9 w-9 md:h-10 md:w-10 items-center justify-center border-2 transition-all",
                    isComplete
                      ? "bg-amber-500 border-amber-500 text-stone-900"
                      : isCurrent
                      ? "border-stone-900 bg-stone-900 text-white"
                      : "border-stone-200 bg-white text-stone-300"
                  )}
                >
                  <StepIcon className="h-4 w-4" />
                </div>
                <span
                  className={cn(
                    "text-[9px] md:text-[10px] uppercase tracking-wider font-semibold whitespace-nowrap",
                    isComplete || isCurrent ? "text-stone-900" : "text-stone-400"
                  )}
                >
                  {step.label}
                </span>
              </div>
              {!isLast && (
                <div
                  className={cn(
                    "flex-1 h-px mx-3 md:mx-4 transition-colors duration-500",
                    currentStep > i ? "bg-amber-500" : "bg-stone-200"
                  )}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============ INFO ROW ============
const InfoRow = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3 py-3 border-b border-stone-100 last:border-0">
    <div className="flex h-8 w-8 items-center justify-center bg-amber-50 text-amber-700 border border-amber-200 flex-shrink-0 mt-0.5">
      <Icon className="h-3.5 w-3.5" />
    </div>
    <div className="min-w-0 flex-1">
      <p className="text-[10px] uppercase tracking-[0.2em] text-stone-500 font-medium mb-0.5">
        {label}
      </p>
      <p className="text-sm text-stone-900 break-words">{value || "—"}</p>
    </div>
  </div>
);

// ============ MAIN COMPONENT ============
const OrderDetailsPage = () => {
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const router = useRouter();
  const params = useParams();
  const hasFetchedRef = useRef(false);

  useEffect(() => {
    if (hasFetchedRef.current) return;
    hasFetchedRef.current = true;
    fetchOrderDetails();
  }, [params.id]);

  const fetchOrderDetails = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const res = await fetch(`/api/orders/${params.id}`);

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || `Failed to fetch order: ${res.status}`);
      }

      const data = await res.json();
      if (data.success) {
        setOrder(data.data);
      } else {
        throw new Error(data.message || "Failed to fetch order");
      }
    } catch (err) {
      console.error("Error fetching order details:", err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!confirm("Are you sure you want to cancel this order? This action cannot be undone.")) return;

    setIsCancelling(true);
    try {
      const res = await fetch(`/api/orders/${params.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled" }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || "Failed to cancel order");
      }

      hasFetchedRef.current = false;
      fetchOrderDetails();
    } catch (err) {
      alert(err.message);
    } finally {
      setIsCancelling(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // ============ LOADING ============
  if (isLoading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-10 w-10 animate-spin text-amber-500 mx-auto" />
          <p className="mt-4 text-[10px] uppercase tracking-[0.25em] text-stone-500">Loading order...</p>
        </div>
      </div>
    );
  }

  // ============ ERROR ============
  if (error || !order) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-stone-200 p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="h-7 w-7 text-rose-600" />
          </div>
          <p className="text-[10px] uppercase tracking-[0.25em] text-rose-700 mb-2">Error</p>
          <h3 className="text-lg font-semibold text-stone-900 mb-2">
            {error ? "Couldn't load order" : "Order not found"}
          </h3>
          <p className="text-sm text-stone-500 mb-6">{error || "This order may have been removed."}</p>
          <button
            onClick={() => router.push("/manage-my-order")}
            className="inline-flex items-center gap-2 px-6 py-3 bg-stone-900 text-white text-xs font-semibold uppercase tracking-[0.2em] hover:bg-amber-500 hover:text-stone-900 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Orders
          </button>
        </div>
      </div>
    );
  }

  // ============ DERIVED ============
  const status = getStatus(order.status);
  const payment = getPayment(order.paymentStatus);
  const StatusIcon = status.icon;
  const itemCount = order.items?.reduce((sum, i) => sum + (i.quantity || 1), 0) || 0;
  const subtotal = (order.totalPrice || 0) - (order.shippingCost || 0);
  const canCancel = ["pending", "processing"].includes(order.status);
  const customer = order.customerInfo || {};

  // Estimated delivery (5-7 days from order date)
  const orderDate = new Date(order.createdAt);
  const deliveryStart = new Date(orderDate.getTime() + 5 * 24 * 60 * 60 * 1000);
  const deliveryEnd = new Date(orderDate.getTime() + 7 * 24 * 60 * 60 * 1000);
  const formatDateRange = (start, end) => {
    const opts = { month: "short", day: "numeric" };
    return `${start.toLocaleDateString(undefined, opts)} – ${end.toLocaleDateString(undefined, opts)}`;
  };

  // ============ RENDER ============
  return (
    <div className="min-h-screen bg-stone-50 pb-20 md:pb-0">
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
          <ol className="flex items-center gap-2 text-[10px] md:text-[11px] uppercase tracking-[0.2em] md:tracking-[0.25em] text-amber-300/60 mb-6 md:mb-8 overflow-hidden">
            <li>
              <button onClick={() => router.push("/")} className="hover:text-amber-200 transition-colors">
                Home
              </button>
            </li>
            <li className="text-amber-300/30">/</li>
            <li>
              <button onClick={() => router.push("/manage-my-order")} className="hover:text-amber-200 transition-colors">
                Orders
              </button>
            </li>
            <li className="text-amber-300/30">/</li>
            <li className="text-amber-200 truncate">
              #{order._id?.substring(0, 8)?.toUpperCase()}
            </li>
          </ol>

          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <p className="text-[10px] md:text-[11px] uppercase tracking-[0.25em] md:tracking-[0.3em] text-amber-400 mb-2">
                Order Details
              </p>
              <h1 className="text-3xl md:text-5xl font-semibold uppercase tracking-tight text-white">
                Order<span className="text-amber-400">.</span>
              </h1>
              <p className="text-sm text-amber-100/50 mt-2 tabular-nums">
                #{order._id?.substring(0, 8)?.toUpperCase()} · Placed {formatDate(order.createdAt)}
              </p>
            </div>

            {/* Status + payment badges */}
            <div className="flex flex-wrap gap-2 flex-shrink-0">
              <span className={cn(
                "inline-flex items-center gap-1.5 px-3 py-2 text-[11px] font-semibold uppercase tracking-wider border",
                status.color
              )}>
                <StatusIcon className="h-3.5 w-3.5" />
                {status.label}
              </span>
              <span className={cn(
                "inline-flex items-center gap-1.5 px-3 py-2 text-[11px] font-semibold uppercase tracking-wider border",
                payment.color
              )}>
                <CreditCard className="h-3.5 w-3.5" />
                {payment.label}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ====== MAIN CONTENT ====== */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 md:py-10">
        {/* Back button */}
        <button
          onClick={() => router.push("/manage-my-order")}
          className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.25em] text-stone-500 hover:text-amber-700 mb-6 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Orders
        </button>

        {/* Order progress timeline */}
        <div className="mb-6 md:mb-8">
          <OrderTimeline currentStatus={order.status} />
        </div>

        {/* Two-column grid: items (left) + summary (right) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* ===== LEFT: Order Items ===== */}
          <div className="lg:col-span-2 space-y-6">
            {/* Items card */}
            <div className="bg-white border border-stone-200 overflow-hidden">
              <div className="px-5 md:px-6 py-4 border-b border-stone-200 bg-stone-50/50 flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.25em] text-amber-700 font-semibold mb-0.5">
                    Your Cart
                  </p>
                  <h2 className="text-base md:text-lg font-semibold text-stone-900">
                    Order Items
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center bg-amber-50 text-amber-700 border border-amber-200">
                    <Package className="h-3.5 w-3.5" />
                  </div>
                  <span className="text-xs uppercase tracking-widest text-stone-600 font-semibold">
                    {itemCount} {itemCount === 1 ? "Item" : "Items"}
                  </span>
                </div>
              </div>

              {/* Items list */}
              <div className="divide-y divide-stone-200">
                {order.items?.length > 0 ? (
                  order.items.map((item, index) => (
                    <div key={index} className="p-4 md:p-5 flex items-center gap-4 hover:bg-amber-50/20 transition-colors">
                      <div className="relative h-16 w-16 md:h-20 md:w-20 flex-shrink-0 bg-stone-100 border border-stone-200 overflow-hidden">
                        {item.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <ShoppingBag className="h-5 w-5 text-stone-400" />
                          </div>
                        )}
                        <div className="absolute -top-1 -right-1 bg-stone-900 text-white text-[9px] font-semibold w-5 h-5 rounded-full flex items-center justify-center tabular-nums">
                          {item.quantity}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-xs md:text-sm font-medium text-stone-900 line-clamp-2">
                          {item.name}
                        </h3>
                        <p className="text-[10px] md:text-xs text-stone-500 uppercase tracking-wider mt-0.5 tabular-nums">
                          ৳{formatPrice(item.price)} each
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-sm md:text-base font-semibold text-stone-900 tabular-nums">
                          ৳{formatPrice((item.price || 0) * (item.quantity || 0))}
                        </p>
                        <p className="text-[10px] text-stone-400 tabular-nums">
                          × {item.quantity}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center">
                    <p className="text-sm text-stone-500 italic">No items in this order.</p>
                  </div>
                )}
              </div>

              {/* Totals */}
              <div className="px-5 md:px-6 py-4 bg-stone-50/50 border-t border-stone-200 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-stone-600">Subtotal</span>
                  <span className="text-stone-900 font-medium tabular-nums">
                    ৳{formatPrice(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-stone-600">
                    Shipping
                    {order.shippingLocation && (
                      <span className="text-stone-400 ml-1">
                        ({order.shippingLocation === "inside" ? "Inside Dhaka" : "Outside Dhaka"})
                      </span>
                    )}
                  </span>
                  <span className="text-stone-900 font-medium tabular-nums">
                    ৳{formatPrice(order.shippingCost || 0)}
                  </span>
                </div>
                <div className="flex justify-between items-baseline pt-3 border-t border-stone-200 mt-3">
                  <span className="text-xs uppercase tracking-[0.2em] font-semibold text-stone-900">
                    Total
                  </span>
                  <span className="text-xl md:text-2xl font-semibold text-stone-900 tabular-nums">
                    ৳{formatPrice(order.totalPrice)}
                  </span>
                </div>
              </div>
            </div>

            {/* Print + cancel actions */}
            <div className="flex flex-col sm:flex-row justify-between gap-3">
              <button
                onClick={handlePrint}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 border border-stone-300 text-stone-700 text-xs font-semibold uppercase tracking-[0.2em] hover:bg-stone-100 transition-colors"
              >
                <Printer className="h-4 w-4" />
                Print Order
              </button>

              {canCancel && (
                <button
                  onClick={handleCancelOrder}
                  disabled={isCancelling}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 border border-rose-300 text-rose-700 text-xs font-semibold uppercase tracking-[0.2em] hover:bg-rose-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isCancelling ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Cancelling...
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4" />
                      Cancel Order
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* ===== RIGHT: Summary sidebar ===== */}
          <div className="lg:col-span-1 space-y-6">
            {/* Delivery info */}
            <div className="bg-white border border-stone-200 p-5 md:p-6">
              <div className="mb-4 flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.25em] text-amber-700 font-semibold mb-1">
                    Delivery
                  </p>
                  <h3 className="text-base font-semibold text-stone-900">
                    Shipping Information
                  </h3>
                </div>
                <div className="flex h-10 w-10 items-center justify-center bg-amber-50 border border-amber-200 flex-shrink-0">
                  <Truck className="h-4 w-4 text-amber-700" />
                </div>
              </div>

              <InfoRow
                icon={Calendar}
                label="Order Date"
                value={formatDateTime(order.createdAt)}
              />
              <InfoRow
                icon={Truck}
                label="Courier"
                value={
                  <>
                    Steadfast Courier
                    <span className="block text-[10px] text-stone-500 mt-0.5">
                      {order.shippingLocation === "inside" ? "Inside Dhaka" : "Outside Dhaka"}
                    </span>
                  </>
                }
              />
              <InfoRow
                icon={Clock}
                label="Estimated Delivery"
                value={
                  order.status === "delivered"
                    ? "Delivered"
                    : order.status === "cancelled"
                    ? "—"
                    : formatDateRange(deliveryStart, deliveryEnd)
                }
              />
            </div>

            {/* Customer info */}
            {(customer.name || customer.phone || customer.address) && (
              <div className="bg-white border border-stone-200 p-5 md:p-6">
                <div className="mb-4 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.25em] text-amber-700 font-semibold mb-1">
                      Recipient
                    </p>
                    <h3 className="text-base font-semibold text-stone-900">
                      Customer Information
                    </h3>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center bg-amber-50 border border-amber-200 flex-shrink-0">
                    <User className="h-4 w-4 text-amber-700" />
                  </div>
                </div>

                {customer.name && <InfoRow icon={User} label="Name" value={customer.name} />}
                {customer.phone && <InfoRow icon={Phone} label="Phone" value={customer.phone} />}
                {customer.email && <InfoRow icon={Mail} label="Email" value={customer.email} />}
                {customer.address && (
                  <InfoRow
                    icon={Home}
                    label="Address"
                    value={
                      <>
                        {customer.address}
                        {customer.city && <span className="block text-xs text-stone-500 mt-0.5">{customer.city}</span>}
                        {customer.country && customer.country !== "Bangladesh" && (
                          <span className="block text-xs text-stone-500">{customer.country}</span>
                        )}
                      </>
                    }
                  />
                )}
              </div>
            )}

            {/* Payment method */}
            <div className="bg-amber-50/60 border border-amber-200/60 p-5 md:p-6">
              <p className="text-[10px] uppercase tracking-[0.25em] text-amber-700 font-semibold mb-3">
                Payment Method
              </p>
              <div className="flex items-center gap-3">
                <CreditCard className="h-5 w-5 text-amber-700 flex-shrink-0" />
                <div>
                  <p className="text-sm text-stone-900 font-medium">
                    Cash on Delivery
                  </p>
                  <p className="text-xs text-stone-600 mt-0.5">
                    Pay when you receive
                  </p>
                </div>
              </div>
            </div>

            {/* Trust badges */}
            <div className="bg-[#0c0904] p-5 md:p-6 relative overflow-hidden">
              <div
                className="pointer-events-none absolute inset-0 z-0"
                style={{
                  background: "radial-gradient(circle at 50% 0%, rgba(217, 168, 79, 0.15), transparent 70%)",
                }}
              />
              <div className="relative z-10 space-y-3">
                <div className="flex items-center gap-2.5 text-xs text-amber-100/80">
                  <Shield className="h-3.5 w-3.5 text-amber-500 flex-shrink-0" />
                  Secure transaction
                </div>
                <div className="flex items-center gap-2.5 text-xs text-amber-100/80">
                  <Lock className="h-3.5 w-3.5 text-amber-500 flex-shrink-0" />
                  Encrypted customer data
                </div>
                <div className="flex items-center gap-2.5 text-xs text-amber-100/80">
                  <Check className="h-3.5 w-3.5 text-amber-500 flex-shrink-0" />
                  Verified order
                </div>
              </div>
            </div>

            {/* Continue shopping */}
            <button
              onClick={() => router.push("/")}
              className="group w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-stone-900 text-white text-xs font-semibold uppercase tracking-[0.2em] hover:bg-amber-500 hover:text-stone-900 transition-colors"
            >
              Continue Shopping
              <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailsPage;
