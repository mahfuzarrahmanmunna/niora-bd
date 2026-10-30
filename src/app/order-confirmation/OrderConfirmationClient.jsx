// app/order-confirmation/OrderConfirmationClient.jsx
"use client";
import { useEffect, useState, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  Check,
  ShoppingBag,
  Home,
  FileText,
  AlertCircle,
  Copy,
  Package,
  Truck,
  Clock,
  Shield,
  Mail,
  Phone,
  ArrowRight,
  Loader2,
  PartyPopper,
  MapPin,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "@studio-freight/lenis";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

// ============ MAIN COMPONENT ============
export default function OrderConfirmationClient() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const orderId = searchParams.get("orderId");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [orderData, setOrderData] = useState(null);
  const [isCopied, setIsCopied] = useState(false);

  const pageRef = useRef(null);
  const successRef = useRef(null);

  // ---------- Lenis smooth scroll ----------
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    const rafId = requestAnimationFrame(raf);

    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  // ---------- Fetch order ----------
  useEffect(() => {
    if (!orderId || orderId === "null" || orderId === "undefined") {
      setError("Invalid Order ID.");
      setLoading(false);
      return;
    }

    const fetchOrder = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/manage-my-order/${orderId}`);
        const data = await response.json();

        if (data.success && data.data) {
          const order = data.data;
          setOrderData(order);

          // Facebook Pixel
          if (window.fbq) {
            window.fbq("track", "Purchase", {
              value: order.totalAmount || order.totalPrice || 0,
              currency: "BDT",
            });
          }

          // GA4 dataLayer
          window.dataLayer = window.dataLayer || [];
          window.dataLayer.push({ ecommerce: null });
          window.dataLayer.push({
            event: "purchase",
            ecommerce: {
              transaction_id: order._id,
              value: order.totalPrice,
              currency: "BDT",
              tax: 0,
              shipping: 0,
              items: order.items?.map((item, index) => ({
                item_id: item.productId,
                item_name: item.name,
                price: item.price,
                quantity: item.quantity,
                index: index + 1,
              })),
            },
          });
        } else {
          throw new Error("Order not found.");
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  // ---------- Success animation ----------
  useEffect(() => {
    if (loading || error || !successRef.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from("[data-success-ring]", {
        scale: 0,
        opacity: 0,
        duration: 0.7,
        ease: "back.out(1.7)",
      })
        .from(
          "[data-success-icon]",
          { scale: 0, duration: 0.5, ease: "back.out(2)" },
          "-=0.3"
        )
        .from("[data-success-eyebrow]", { y: 20, opacity: 0, duration: 0.5 })
        .from(
          "[data-success-title] span",
          {
            yPercent: 120,
            opacity: 0,
            duration: 0.9,
            stagger: 0.08,
            ease: "power4.out",
          },
          "-=0.2"
        )
        .from("[data-success-desc]", { y: 20, opacity: 0, duration: 0.6 }, "-=0.4")
        .from("[data-order-card]", { y: 30, opacity: 0, duration: 0.7 }, "-=0.3")
        .from(
          "[data-timeline-item]",
          { x: -20, opacity: 0, duration: 0.5, stagger: 0.12 },
          "-=0.3"
        )
        .from("[data-summary] > *", { y: 20, opacity: 0, duration: 0.5, stagger: 0.06 }, "-=0.3")
        .from("[data-actions] > *", { y: 20, opacity: 0, duration: 0.5, stagger: 0.08 }, "-=0.3");

      // Pulsing ring animation
      gsap.to("[data-pulse-ring]", {
        scale: 1.4,
        opacity: 0,
        duration: 1.8,
        repeat: -1,
        ease: "power2.out",
      });
    }, successRef);
    return () => ctx.revert();
  }, [loading, error]);

  // ---------- Copy order ID ----------
  const handleCopyOrderId = async () => {
    if (!orderId) return;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(orderId);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = orderId;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand("copy");
        document.body.removeChild(textArea);
      }

      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  };

  // ---------- Helpers ----------
  const formatPrice = (val) =>
    typeof val === "string" ? parseFloat(val).toFixed(2) : (val || 0).toFixed(2);

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  // ---------- Loading ----------
  if (loading) {
    return (
      <div className="bg-stone-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="h-12 w-12 border-t-2 border-b-2 border-amber-500 animate-spin rounded-full mx-auto mb-4" />
          <p className="text-[11px] uppercase tracking-[0.25em] text-stone-500">
            Loading Order
          </p>
        </div>
      </div>
    );
  }

  // ---------- Error ----------
  if (error) {
    return (
      <div className="bg-stone-50 min-h-screen flex items-center justify-center px-4">
        <div className="text-center py-12 px-6 max-w-md">
          <div className="w-20 h-20 rounded-full bg-rose-50 flex items-center justify-center mb-6 border border-rose-200">
            <AlertCircle className="w-9 h-9 text-rose-600" />
          </div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-rose-700 mb-2">
            Error
          </p>
          <h3 className="text-xl font-medium text-stone-900 mb-3">
            Order Not Found
          </h3>
          <p className="text-stone-500 mb-8 text-sm">{error}</p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-stone-900 text-white text-xs font-semibold uppercase tracking-widest hover:bg-amber-500 hover:text-stone-900 transition-colors"
          >
            <Home className="w-4 h-4" />
            Go to Homepage
          </Link>
        </div>
      </div>
    );
  }

  // ---------- Computed ----------
  const customerName = orderData?.shippingAddress?.name || "Customer";
  const customerPhone = orderData?.shippingAddress?.phone;
  const customerAddress = orderData?.shippingAddress?.address;
  const customerCity = orderData?.shippingAddress?.city;
  const customerEmail = orderData?.shippingAddress?.email;
  const totalAmount = orderData?.totalAmount || orderData?.totalPrice || 0;
  const orderItems = orderData?.items || [];
  const itemCount = orderItems.reduce((sum, item) => sum + item.quantity, 0);

  // Estimated delivery (5-7 days from now)
  const today = new Date();
  const deliveryStart = new Date(today.getTime() + 5 * 24 * 60 * 60 * 1000);
  const deliveryEnd = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
  const formatDateRange = (start, end) => {
    const opts = { month: "short", day: "numeric" };
    return `${start.toLocaleDateString(undefined, opts)} – ${end.toLocaleDateString(
      undefined,
      opts
    )}`;
  };

  // Order timeline steps
  const timeline = [
    {
      icon: Check,
      title: "Order Confirmed",
      desc: formatDate(orderData?.createdAt || new Date()),
      active: true,
      done: true,
    },
    {
      icon: Package,
      title: "Processing",
      desc: "We're preparing your items",
      active: false,
      done: false,
    },
    {
      icon: Truck,
      title: "Out for Delivery",
      desc: `Est. ${formatDateRange(deliveryStart, deliveryEnd)}`,
      active: false,
      done: false,
    },
    {
      icon: Home,
      title: "Delivered",
      desc: "Package handed over",
      active: false,
      done: false,
    },
  ];

  return (
    <div ref={pageRef} className="bg-stone-50 min-h-screen">
      {/* ====== DARK GOLD HERO WITH ANIMATED SUCCESS ====== */}
      <div className="relative bg-[#0c0904] pt-20 md:pt-24 overflow-hidden">
        {/* Gold glow background */}
        <div
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              "radial-gradient(circle at 50% 30%, rgba(217, 168, 79, 0.2), transparent 50%), radial-gradient(circle at 80% 70%, rgba(180, 130, 50, 0.1), transparent 55%)",
          }}
        />
        {/* Subtle grid */}
        <div
          className="pointer-events-none absolute inset-0 z-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />
        {/* Grain */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[1] opacity-[0.05] mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          }}
        />

        <div
          ref={successRef}
          className="relative z-10 mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12 md:py-20 text-center"
        >
          {/* Animated success icon */}
          <div className="relative w-24 h-24 mx-auto mb-6">
            {/* Pulsing ring */}
            <div
              data-pulse-ring
              className="absolute inset-0 rounded-full border-2 border-amber-500"
            />
            {/* Static ring */}
            <div
              data-success-ring
              className="relative w-24 h-24 rounded-full bg-amber-500/10 flex items-center justify-center border-2 border-amber-500"
            >
              <CheckCircle2
                data-success-icon
                className="h-12 w-12 text-amber-400"
                strokeWidth={2}
              />
            </div>
          </div>

          <p
            data-success-eyebrow
            className="text-[11px] uppercase tracking-[0.3em] text-amber-300 mb-3"
          >
            <PartyPopper className="inline-block h-3.5 w-3.5 mr-1.5 -mt-0.5" />
            Order Confirmed
          </p>

          <h1
            data-success-title
            className="text-3xl md:text-5xl font-semibold uppercase leading-[0.95] tracking-tight text-white mb-4"
          >
            {"Thank You".split(" ").map((word, i) => (
              <span
                key={i}
                className="inline-block overflow-hidden align-bottom pb-1 md:pb-2 -mb-1 md:-mb-2 mr-2 md:mr-3"
              >
                <span className="inline-block will-change-transform">{word}</span>
              </span>
            ))}
            <span className="text-amber-400">.</span>
          </h1>

          <p
            data-success-desc
            className="text-sm md:text-lg text-amber-100/60 leading-relaxed max-w-xl mx-auto"
          >
            Your order has been placed successfully, {customerName.split(" ")[0]}.
            We've received your details and will start preparing your items right
            away.
          </p>
        </div>
      </div>

      {/* ====== MAIN CONTENT ====== */}
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-10 md:py-14">
        {/* Order ID card */}
        <div
          data-order-card
          onClick={handleCopyOrderId}
          className="bg-white border border-stone-200 p-5 md:p-6 flex items-center justify-between cursor-pointer hover:border-amber-300 transition-colors group mb-6 md:mb-8"
        >
          <div className="text-left min-w-0 flex-1">
            <p className="text-[10px] uppercase tracking-[0.25em] text-stone-500 mb-1.5">
              Order ID
            </p>
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-base md:text-lg font-mono font-semibold text-stone-900 truncate">
                {orderId ? orderId.substring(0, 16) : "N/A"}
                {orderId && orderId.length > 16 ? "..." : ""}
              </p>
              {isCopied ? (
                <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-emerald-700 font-semibold bg-emerald-50 px-2 py-1">
                  <Check className="w-3 h-3" />
                  Copied
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-stone-400 group-hover:text-amber-700 transition-colors">
                  <Copy className="w-3 h-3" />
                  Tap to copy
                </span>
              )}
            </div>
          </div>
          <div className="flex h-10 w-10 md:h-12 md:w-12 items-center justify-center bg-amber-50 text-amber-700 border border-amber-200 flex-shrink-0">
            <FileText className="h-4 w-4 md:h-5 md:w-5" />
          </div>
        </div>

        {/* Order timeline */}
        <div className="bg-white border border-stone-200 p-5 md:p-8 mb-6 md:mb-8">
          <div className="mb-6">
            <p className="text-[11px] uppercase tracking-[0.25em] text-amber-700 mb-1">
              Track Your Order
            </p>
            <h2 className="text-lg md:text-xl font-semibold text-stone-900">
              What Happens Next?
            </h2>
          </div>

          <div className="space-y-1">
            {timeline.map((step, i) => {
              const StepIcon = step.icon;
              return (
                <div
                  key={i}
                  data-timeline-item
                  className="flex gap-4 pb-6 last:pb-0 relative"
                >
                  {/* Vertical line */}
                  {i < timeline.length - 1 && (
                    <div className="absolute left-5 top-12 bottom-0 w-px bg-stone-200" />
                  )}

                  {/* Icon */}
                  <div
                    className={`flex h-10 w-10 items-center justify-center flex-shrink-0 border-2 transition-colors ${
                      step.done
                        ? "border-amber-500 bg-amber-500 text-stone-900"
                        : "border-stone-200 bg-stone-50 text-stone-400"
                    }`}
                  >
                    <StepIcon className="h-4 w-4" />
                  </div>

                  {/* Text */}
                  <div className="flex-1 pt-1">
                    <div className="flex items-center justify-between gap-3">
                      <h3
                        className={`text-sm font-semibold ${
                          step.done ? "text-stone-900" : "text-stone-500"
                        }`}
                      >
                        {step.title}
                      </h3>
                      {step.done && (
                        <span className="text-[9px] uppercase tracking-wider bg-amber-50 text-amber-700 px-2 py-0.5 font-semibold border border-amber-200">
                          Done
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-stone-500 mt-1">{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Order details + Summary grid */}
        <div data-summary className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6 md:mb-8">
          {/* Shipping address */}
          <div className="bg-white border border-stone-200 p-5 md:p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex h-8 w-8 items-center justify-center bg-amber-50 text-amber-700 border border-amber-200">
                <MapPin className="h-4 w-4" />
              </div>
              <h3 className="text-sm font-semibold text-stone-900 uppercase tracking-wider">
                Shipping To
              </h3>
            </div>
            <div className="text-sm text-stone-700 space-y-1">
              <p className="font-semibold text-stone-900">{customerName}</p>
              {customerAddress && <p>{customerAddress}</p>}
              {customerCity && <p>{customerCity}</p>}
              {customerPhone && (
                <p className="flex items-center gap-1.5 mt-2 text-stone-600">
                  <Phone className="h-3.5 w-3.5 text-amber-700" />
                  {customerPhone}
                </p>
              )}
              {customerEmail && (
                <p className="flex items-center gap-1.5 text-stone-600">
                  <Mail className="h-3.5 w-3.5 text-amber-700" />
                  <span className="truncate">{customerEmail}</span>
                </p>
              )}
            </div>
          </div>

          {/* Order summary */}
          <div className="bg-[#0c0904] text-white p-5 md:p-6 relative overflow-hidden">
            <div
              className="pointer-events-none absolute inset-0 z-0"
              style={{
                background:
                  "radial-gradient(circle at 50% 0%, rgba(217, 168, 79, 0.18), transparent 70%)",
              }}
            />
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-4">
                <div className="flex h-8 w-8 items-center justify-center bg-amber-500/15 text-amber-400 border border-amber-500/30">
                  <Package className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-semibold text-amber-100 uppercase tracking-wider">
                  Order Summary
                </h3>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-amber-100/70">
                    {itemCount} {itemCount === 1 ? "Item" : "Items"}
                  </span>
                  <span className="text-amber-100 font-medium tabular-nums">
                    ৳{formatPrice(totalAmount - (orderData?.shippingCost || 0))}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-amber-100/70">Shipping</span>
                  <span className="text-amber-100 font-medium tabular-nums">
                    ৳{formatPrice(orderData?.shippingCost || 0)}
                  </span>
                </div>
                <div className="flex justify-between items-baseline pt-3 border-t border-amber-900/40 mt-3">
                  <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-amber-100">
                    Total Paid
                  </span>
                  <span className="text-xl font-semibold text-amber-400 tabular-nums">
                    ৳{formatPrice(totalAmount)}
                  </span>
                </div>
                <div className="pt-3 mt-3 border-t border-amber-900/40">
                  <div className="flex items-center gap-2 text-xs text-amber-100/70">
                    <Clock className="h-3.5 w-3.5 text-amber-400" />
                    <span>Est. delivery: {formatDateRange(deliveryStart, deliveryEnd)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Items list (if order items available) */}
        {orderItems.length > 0 && (
          <div data-summary className="bg-white border border-stone-200 p-5 md:p-6 mb-6 md:mb-8">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex h-8 w-8 items-center justify-center bg-amber-50 text-amber-700 border border-amber-200">
                <ShoppingBag className="h-4 w-4" />
              </div>
              <h3 className="text-sm font-semibold text-stone-900 uppercase tracking-wider">
                Items Ordered
              </h3>
            </div>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {orderItems.map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="relative w-12 h-12 bg-stone-100 overflow-hidden flex-shrink-0 border border-stone-200">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <Package className="h-4 w-4 text-stone-400" />
                      </div>
                    )}
                    <div className="absolute -top-1 -right-1 bg-stone-900 text-white text-[9px] font-semibold w-5 h-5 rounded-full flex items-center justify-center tabular-nums">
                      {item.quantity}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-medium text-stone-900 line-clamp-1">
                      {item.name}
                    </h4>
                    <p className="text-[10px] text-stone-500 uppercase tracking-wider mt-0.5">
                      ৳{formatPrice(item.price)} each
                    </p>
                  </div>
                  <div className="text-sm font-semibold text-stone-900 tabular-nums flex-shrink-0">
                    ৳{formatPrice(item.price * item.quantity)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Trust badges */}
        <div
          data-summary
          className="grid grid-cols-3 gap-3 mb-6 md:mb-8"
        >
          {[
            { icon: Shield, title: "Secure Order", desc: "Protected" },
            { icon: Truck, title: "Fast Delivery", desc: "5–7 days" },
            { icon: CheckCircle2, title: "Verified", desc: "Confirmed" },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <div
                key={t.title}
                className="bg-white border border-stone-200 p-3 md:p-4 flex flex-col items-center text-center"
              >
                <div className="flex h-9 w-9 items-center justify-center bg-amber-50 text-amber-700 border border-amber-200 mb-2">
                  <Icon className="h-4 w-4" />
                </div>
                <h4 className="text-[10px] md:text-[11px] font-semibold text-stone-900 uppercase tracking-wider mb-0.5">
                  {t.title}
                </h4>
                <p className="text-[9px] md:text-[10px] text-stone-500">{t.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Action buttons */}
        <div data-actions className="space-y-3">
          <button
            onClick={() => router.push("/all-products")}
            className="group w-full inline-flex items-center justify-center gap-3 px-8 py-4 bg-stone-900 text-white text-xs font-semibold uppercase tracking-[0.2em] hover:bg-amber-500 hover:text-stone-900 transition-colors duration-500"
          >
            <ShoppingBag className="h-4 w-4" />
            Continue Shopping
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => router.push("/manage-my-order")}
              className="inline-flex items-center justify-center gap-2 px-4 py-3.5 border border-stone-300 text-stone-700 text-[11px] font-semibold uppercase tracking-[0.2em] hover:bg-stone-100 transition-colors"
            >
              <Package className="h-4 w-4" />
              My Orders
            </button>
            <button
              onClick={() => router.push("/")}
              className="inline-flex items-center justify-center gap-2 px-4 py-3.5 border border-stone-300 text-stone-700 text-[11px] font-semibold uppercase tracking-[0.2em] hover:bg-stone-100 transition-colors"
            >
              <Home className="h-4 w-4" />
              Homepage
            </button>
          </div>
        </div>

        {/* Support footer */}
        <div
          data-summary
          className="mt-10 md:mt-14 pt-6 border-t border-stone-200 text-center"
        >
          <p className="text-[10px] uppercase tracking-[0.25em] text-stone-500 mb-2">
            Need Help?
          </p>
          <p className="text-sm text-stone-600 mb-3">
            Our support team is here for you.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <a
              href="tel:+8801782784435"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-amber-700 hover:text-amber-900 transition-colors"
            >
              <Phone className="h-3.5 w-3.5" />
              +880 1782-784435
            </a>
            <span className="text-stone-300">·</span>
            <a
              href="mailto:hello@mrimperial.com"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-amber-700 hover:text-amber-900 transition-colors"
            >
              <Mail className="h-3.5 w-3.5" />
              hello@mrimperial.com
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}