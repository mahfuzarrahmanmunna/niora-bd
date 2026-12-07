// app/payment/PaymentClient.jsx
"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useCart } from "../context/CartContext";
import { rememberOrder } from "@/lib/myOrders";
import {
  Loader2,
  ArrowLeft,
  ArrowRight,
  Truck,
  AlertCircle,
  Package,
  Lock,
  Shield,
  Check,
  CheckCircle2,
  User,
  Phone,
  Mail,
  MapPin,
  Home,
  Clock,
  Banknote,
  Wallet,
  ShoppingBag,
  ChevronRight,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "@studio-freight/lenis";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

// ============ ICON INPUT FIELD ============
const IconField = ({
  label,
  name,
  value,
  onChange,
  onBlur,
  type = "text",
  required = true,
  placeholder,
  full = false,
  icon: Icon,
  autoComplete,
  error,
}) => (
  <div className={full ? "md:col-span-2" : ""}>
    <label
      htmlFor={name}
      className="block text-xs tracking-wide text-stone-500 mb-2"
    >
      {label}{" "}
      {required ? (
        <span className="text-amber-700">*</span>
      ) : (
        <span className="text-stone-400">(optional)</span>
      )}
    </label>
    <div className="relative">
      {Icon && (
        <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400 pointer-events-none" />
      )}
      <input
        type={type}
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={placeholder}
        required={required}
        autoComplete={autoComplete}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? `${name}-error` : undefined}
        className={`w-full ${
          Icon ? "pl-11" : "pl-4"
        } pr-4 py-3.5 bg-stone-50 border ${
          error ? "border-rose-400" : "border-stone-200"
        } focus:outline-none focus:border-amber-500 focus:bg-white text-sm transition-all placeholder-stone-400`}
      />
    </div>
    {error && (
      <p id={`${name}-error`} className="mt-1.5 text-xs text-rose-700">
        {error}
      </p>
    )}
  </div>
);

// ============ MAIN COMPONENT ============
export default function PaymentClient() {
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [touched, setTouched] = useState({});

  const router = useRouter();
  const { data: session } = useSession();
  const { clearCart } = useCart();
  const pageRef = useRef(null);
  const formRef = useRef(null);

  const [customerInfo, setCustomerInfo] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    country: "Bangladesh",
  });

  // ---------- Prefill from the signed-in account ----------
  useEffect(() => {
    if (!session?.user) return;
    setCustomerInfo((prev) => ({
      ...prev,
      name: prev.name || session.user.name || "",
      email: prev.email || session.user.email || "",
    }));
  }, [session?.user]);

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

  // ---------- Read order from localStorage ----------
  useEffect(() => {
    try {
      const pendingOrder = localStorage.getItem("pendingOrder");

      if (!pendingOrder) {
        setError("No pending order found. Please go back and try again.");
        setIsLoading(false);
        return;
      }

      const orderData = JSON.parse(pendingOrder);
      setOrder(orderData);
    } catch (err) {
      console.error("Error reading order from localStorage:", err);
      setError("Invalid order data. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const hasOrder = Boolean(order);

  // ---------- Entrance animations ----------
  useEffect(() => {
    if (isLoading || !hasOrder) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from("[data-banner]", { y: 20, opacity: 0, duration: 0.6 })
        .from("[data-steps]", { y: 20, opacity: 0, duration: 0.6 }, "-=0.3")
        .from(
          "[data-main] > *",
          { y: 30, opacity: 0, duration: 0.6, stagger: 0.08 },
          "-=0.3"
        )
        .from(
          "[data-summary] > *",
          { y: 30, opacity: 0, duration: 0.6, stagger: 0.06 },
          "-=0.6"
        );
    }, pageRef);
    return () => ctx.revert();
    // Only once the order loads, not when its delivery area changes.
  }, [isLoading, hasOrder]);

  // ---------- Handlers ----------
  const changeArea = (area) => {
    const shippingCost = order.shippingRates[area];
    const updated = {
      ...order,
      shippingLocation: area,
      shippingCost,
      totalPrice: order.totalPrice - (order.shippingCost || 0) + shippingCost,
    };
    setOrder(updated);
    localStorage.setItem("pendingOrder", JSON.stringify(updated));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCustomerInfo((prev) => ({ ...prev, [name]: value }));
    setError(null);
  };

  const handleBlur = (e) => {
    setTouched((prev) => ({ ...prev, [e.target.name]: true }));
  };

  const validateField = (name, value) => {
    if (name === "email" && !value?.trim()) return "";
    if (!value?.trim()) return "Required";
    if (
      name === "phone" &&
      (!/^\+?[\d\s-]+$/.test(value.trim()) ||
        value.replace(/\D/g, "").length < 10)
    ) {
      return "Enter a valid phone number";
    }
    if (name === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
      return "Invalid email";
    return "";
  };

  const validateForm = () => {
    const required = ["name", "phone", "address", "city"];
    const errors = {};
    required.forEach((field) => {
      const err = validateField(field, customerInfo[field]);
      if (err) errors[field] = err;
    });
    if (customerInfo.email.trim()) {
      const emailErr = validateField("email", customerInfo.email);
      if (emailErr) errors.email = emailErr;
    }
    setTouched(
      ["name", "phone", "address", "city", "email"].reduce(
        (acc, f) => ({ ...acc, [f]: true }),
        {}
      )
    );
    return ["name", "phone", "email", "city", "address"].find((f) => errors[f]);
  };

  const handlePayment = async (e) => {
    e?.preventDefault();
    if (!order) return;

    const invalidField = validateForm();
    if (invalidField) {
      setError("Please correct the highlighted fields");
      const input = document.getElementById(invalidField);
      input?.focus({ preventScroll: true });
      input?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const response = await fetch("/api/manage-my-order/cod", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerInfo,
          items: order.items,
          totalPrice: order.totalPrice,
          shippingCost: order.shippingCost,
          shippingLocation: order.shippingLocation,
        }),
      });

      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("text/html")) {
        throw new Error(
          "COD API route not found. Make sure /api/manage-my-order/cod/route.js exists."
        );
      }

      if (!response.ok) {
        let errorMessage = `Server error (${response.status})`;
        try {
          const errData = await response.json();
          errorMessage = errData.message || errorMessage;
        } catch (e) {}
        throw new Error(errorMessage);
      }

      const data = await response.json();

      if (data.success) {
        localStorage.removeItem("pendingOrder");
        rememberOrder(data.data._id);
        if (order.fromCart) clearCart();
        router.push(`/order-confirmation?orderId=${data.data._id}`);
      } else {
        throw new Error(data.message || "Order confirmation failed.");
      }
    } catch (err) {
      console.error("Error processing payment:", err);
      setError(err.message || "Failed to process order. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  // ---------- Helpers ----------
  const formatPrice = (price) => {
    const num = typeof price === "string" ? parseFloat(price) : price;
    return isNaN(num) ? "0.00" : num.toFixed(2);
  };

  // ---------- Error / No order state ----------
  if (error && !order) {
    return (
      <div className="bg-stone-50 min-h-screen flex items-center justify-center px-4">
        <div className="text-center py-12 px-6 max-w-md">
          <div className="w-20 h-20 rounded-full bg-rose-50 flex items-center justify-center mb-6 border border-rose-200">
            <AlertCircle className="w-9 h-9 text-rose-600" />
          </div>
          <p className="text-[13px] tracking-wide text-rose-700 mb-2">
            Error
          </p>
          <h3 className="text-xl font-medium text-stone-900 mb-3">
            Something went wrong
          </h3>
          <p className="text-stone-500 mb-8 text-sm">{error}</p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-stone-900 text-white text-xs font-semibold tracking-wide hover:bg-amber-500 hover:text-stone-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  // ---------- Loading state ----------
  if (isLoading) {
    return (
      <div className="bg-stone-50 min-h-screen flex items-center justify-center">
        <div className="h-12 w-12 border-t-2 border-b-2 border-amber-500 animate-spin rounded-full" />
      </div>
    );
  }

  // ---------- Computed ----------
  const subtotal = order.totalPrice - (order.shippingCost || 0);
  const itemCount =
    order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  // Estimated delivery (5-7 days)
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

  return (
    <div ref={pageRef} className="bg-stone-50 min-h-screen pb-24 md:pb-0">
      {/* ====== DARK GOLD BANNER ====== */}
      <div className="relative bg-[#14120d] pt-20 md:pt-24 overflow-hidden">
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
          data-banner
          className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-6 md:pb-10"
        >
          {/* Breadcrumb */}
          <ol className="flex items-center gap-2 text-xs md:text-[13px] tracking-wide tracking-wide text-amber-300/60 mb-6 md:mb-8">
            <li>
              <Link href="/" className="hover:text-amber-200 transition-colors">
                Home
              </Link>
            </li>
            <li className="text-amber-300/30">/</li>
            <li>
              <Link
                href="/manage-add-to-cart"
                className="hover:text-amber-200 transition-colors"
              >
                Cart
              </Link>
            </li>
            <li className="text-amber-300/30">/</li>
            <li className="text-amber-200">Payment</li>
          </ol>

          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs md:text-[13px] tracking-wide tracking-wide text-amber-400 mb-2">
                Cash on Delivery
              </p>
              <h1 className="text-3xl md:text-5xl font-semibold tracking-tight text-white">
                Payment<span className="text-amber-400">.</span>
              </h1>
            </div>
            <button
              onClick={() => router.back()}
              className="hidden md:flex items-center gap-1.5 text-[13px] tracking-wide text-amber-300/70 hover:text-amber-200 transition-colors flex-shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
          </div>
        </div>
      </div>

      {/* ====== MAIN CONTENT ====== */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 md:py-14">
        {/* Progress indicator */}
        <div data-steps className="mb-8 md:mb-12">
          {/* Mobile */}
          <div className="md:hidden">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs tracking-wide text-amber-700 font-semibold">
                Final Step
              </span>
              <span className="text-xs tracking-wide text-stone-500">
                Confirm Order
              </span>
            </div>
            <div className="h-1 bg-stone-200 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-amber-400 transition-all duration-700 ease-out"
                style={{ width: "100%" }}
              />
            </div>
          </div>

          {/* Desktop */}
          <div className="hidden md:flex items-center">
            {[
              { num: 1, label: "Cart", icon: ShoppingBag, done: true },
              { num: 2, label: "Details", icon: Package, done: true },
              { num: 3, label: "Confirm", icon: Check, done: false, active: true },
            ].map((s, i) => {
              const StepIcon = s.icon;
              return (
                <div
                  key={s.num}
                  className={`flex items-center ${i < 2 ? "flex-1" : ""}`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-10 w-10 items-center justify-center border-2 transition-all duration-500 ${
                        s.done
                          ? "border-amber-500 bg-amber-500 text-stone-900"
                          : s.active
                          ? "border-stone-900 bg-stone-900 text-white"
                          : "border-stone-300 bg-white text-stone-400"
                      }`}
                    >
                      {s.done ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        <StepIcon className="h-4 w-4" />
                      )}
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs tracking-wide text-stone-400">
                        Step {s.num}
                      </span>
                      <span
                        className={`text-[13px] tracking-wide font-semibold transition-colors duration-300 ${
                          s.done || s.active ? "text-stone-900" : "text-stone-400"
                        }`}
                      >
                        {s.label}
                      </span>
                    </div>
                  </div>
                  {i < 2 && (
                    <div
                      className={`flex-1 h-px mx-4 md:mx-6 transition-colors duration-500 ${
                        s.done ? "bg-amber-500" : "bg-stone-200"
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-10">
          {/* ===== MAIN CONTENT (LEFT) ===== */}
          <div data-main className="lg:col-span-2 space-y-6">
            {/* Error banner */}
            {error && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 flex items-start gap-3 text-sm">
                <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p>{error}</p>
                  <button
                    type="button"
                    className="mt-1.5 text-xs tracking-wider text-rose-800 hover:text-rose-900 font-semibold"
                    onClick={() => setError(null)}
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            )}

            {/* Delivery info cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
              {/* Courier */}
              <div className="bg-white border border-stone-200 rounded-2xl p-4 md:p-5 flex items-start gap-3">
                <div className="flex h-10 w-10 md:h-11 md:w-11 items-center justify-center bg-amber-50 text-amber-700 border border-amber-200 flex-shrink-0">
                  <Package className="h-4 w-4 md:h-5 md:w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs tracking-wide text-stone-500 mb-1">
                    Courier
                  </p>
                  <p className="text-sm font-semibold text-stone-900 mb-0.5">
                    Steadfast Courier
                  </p>
                  <p className="text-xs text-stone-500">
                    {order.shippingLocation === "inside"
                      ? "Inside Dhaka"
                      : "Outside Dhaka"}{" "}
                    · ৳{formatPrice(order.shippingCost || 0)}
                  </p>
                </div>
              </div>

              {/* Payment method */}
              <div className="bg-white border border-stone-200 rounded-2xl p-4 md:p-5 flex items-start gap-3">
                <div className="flex h-10 w-10 md:h-11 md:w-11 items-center justify-center bg-amber-50 text-amber-700 border border-amber-200 flex-shrink-0">
                  <Banknote className="h-4 w-4 md:h-5 md:w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs tracking-wide text-stone-500 mb-1">
                    Payment
                  </p>
                  <p className="text-sm font-semibold text-stone-900 mb-0.5">
                    Cash on Delivery
                  </p>
                  <p className="text-xs text-stone-500">
                    Pay when you receive
                  </p>
                </div>
              </div>
            </div>

            {/* Estimated delivery */}
            <div className="bg-amber-50/60 border border-amber-200/60 px-4 py-3 flex items-center gap-3">
              <Clock className="h-5 w-5 text-amber-700 flex-shrink-0" />
              <div>
                <p className="text-xs tracking-wide text-amber-700 font-semibold">
                  Estimated Delivery
                </p>
                <p className="text-sm text-stone-700 font-medium">
                  {formatDateRange(deliveryStart, deliveryEnd)}
                </p>
              </div>
            </div>

            {/* Delivery form */}
            <div ref={formRef} className="bg-white border border-stone-200 rounded-2xl p-5 md:p-10">
              <div className="mb-6 md:mb-8 flex items-start justify-between gap-4">
                <div>
                  <p className="text-[13px] tracking-wide text-amber-700 mb-2">
                    Delivery Information
                  </p>
                  <h2 className="text-xl md:text-2xl font-semibold text-stone-900">
                    Where should we deliver?
                  </h2>
                </div>
                <div className="hidden md:flex h-10 w-10 items-center justify-center bg-amber-50 border border-amber-200">
                  <Truck className="h-4 w-4 text-amber-700" />
                </div>
              </div>

              <form
                onSubmit={handlePayment}
                noValidate
                className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5"
              >
                {/* Cart orders already chose an area in the cart */}
                {order.shippingRates && (
                  <fieldset className="md:col-span-2">
                    <legend className="block text-xs tracking-wide text-stone-500 mb-2">Delivery area</legend>
                    <div className="grid grid-cols-2 gap-2 md:gap-3">
                      {[
                        ["inside", "Inside Dhaka"],
                        ["outside", "Outside Dhaka"],
                      ].map(([value, label]) => (
                        <label
                          key={value}
                          className="cursor-pointer rounded-xl border border-stone-300 bg-white px-3 py-3 text-center text-sm font-medium text-stone-800 transition-colors has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-amber-600"
                        >
                          <input
                            type="radio"
                            name="delivery-area"
                            value={value}
                            checked={order.shippingLocation === value}
                            onChange={() => changeArea(value)}
                            className="sr-only"
                          />
                          {label}
                          <span className="block text-xs font-normal opacity-80">
                            {order.shippingRates[value] ? `৳${order.shippingRates[value]}` : "Free delivery"}
                          </span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                )}
                <IconField
                  label="Full Name"
                  name="name"
                  value={customerInfo.name}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  error={touched.name ? validateField("name", customerInfo.name) : ""}
                  required
                  placeholder="Your full name"
                  icon={User}
                  autoComplete="name"
                />
                <IconField
                  label="Phone Number"
                  name="phone"
                  type="tel"
                  value={customerInfo.phone}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  error={touched.phone ? validateField("phone", customerInfo.phone) : ""}
                  required
                  placeholder="01XXXXXXXXX"
                  icon={Phone}
                  autoComplete="tel"
                />
                <IconField
                  label="Email"
                  name="email"
                  type="email"
                  value={customerInfo.email}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  error={touched.email ? validateField("email", customerInfo.email) : ""}
                  required={false}
                  placeholder="you@example.com"
                  icon={Mail}
                  autoComplete="email"
                />
                <IconField
                  label="City"
                  name="city"
                  value={customerInfo.city}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  error={touched.city ? validateField("city", customerInfo.city) : ""}
                  required
                  placeholder="Dhaka"
                  icon={MapPin}
                  autoComplete="address-level2"
                />
                <IconField
                  label="Full Address"
                  name="address"
                  value={customerInfo.address}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  error={touched.address ? validateField("address", customerInfo.address) : ""}
                  required
                  placeholder="House, Road, Area"
                  icon={Home}
                  full
                  autoComplete="street-address"
                />

                {/* Desktop submit */}
                <div className="md:col-span-2 hidden md:flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => router.back()}
                    className="inline-flex items-center justify-center gap-2 px-6 py-4 border border-stone-300 text-stone-700 text-xs font-semibold tracking-wide hover:bg-stone-100 transition-colors"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="group flex-1 inline-flex items-center justify-center gap-2 px-8 py-4 bg-amber-500 text-stone-900 text-xs font-semibold tracking-wide hover:bg-amber-400 disabled:bg-stone-200 disabled:text-stone-400 disabled:cursor-not-allowed transition-colors"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Check className="h-4 w-4" />
                        Confirm Cash on Delivery
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </>
                    )}
                  </button>
                </div>

                {/* Mobile submit (inline, also sticky bar will appear) */}
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="md:hidden inline-flex items-center justify-center gap-2 px-6 py-4 bg-amber-500 text-stone-900 text-xs font-semibold tracking-wide disabled:bg-stone-200 disabled:text-stone-400 disabled:cursor-not-allowed transition-colors"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4" />
                      Confirm Order
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* ===== ORDER SUMMARY (RIGHT) ===== */}
          <div data-summary className="lg:col-span-1">
            <div className="bg-white border border-stone-200 rounded-2xl p-5 md:p-8 lg:sticky lg:top-24">
              <div className="mb-5">
                <p className="text-[13px] tracking-wide text-amber-700 mb-1">
                  Your Cart
                </p>
                <h2 className="text-xl font-semibold text-stone-900">
                  Order Summary
                </h2>
              </div>

              {/* Item count */}
              <div className="flex items-center gap-2 mb-4 pb-4 border-b border-stone-200">
                <div className="flex h-8 w-8 items-center justify-center bg-amber-50 text-amber-700 border border-amber-200">
                  <Package className="h-4 w-4" />
                </div>
                <span className="text-xs tracking-wide text-stone-600 font-semibold">
                  {itemCount} {itemCount === 1 ? "Item" : "Items"}
                </span>
              </div>

              {/* Items */}
              <div className="space-y-3 mb-5 max-h-80 overflow-y-auto pr-1">
                {order.items && order.items.length > 0 ? (
                  order.items.map((item, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <div className="relative w-14 h-14 bg-stone-100 overflow-hidden flex-shrink-0 border border-stone-200">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <Package className="h-5 w-5 text-stone-400" />
                          </div>
                        )}
                        <div className="absolute -top-1 -right-1 bg-stone-900 text-white text-xs font-semibold w-5 h-5 rounded-full flex items-center justify-center tabular-nums">
                          {item.quantity}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-xs font-medium text-stone-900 line-clamp-1">
                          {item.name}
                        </h3>
                        <p className="text-xs text-stone-500 tracking-wider mt-0.5">
                          ৳{formatPrice(item.price)} each
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-sm font-semibold text-stone-900 tabular-nums">
                          ৳{formatPrice(item.price * item.quantity)}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-stone-500 text-sm text-center py-4">
                    No items found
                  </p>
                )}
              </div>

              {/* Totals */}
              <div className="border-t border-stone-200 pt-5 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-stone-600">Subtotal</span>
                  <span className="text-stone-900 font-medium tabular-nums">
                    ৳{formatPrice(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-stone-600">Shipping</span>
                  <span className="text-stone-900 font-medium tabular-nums">
                    ৳{formatPrice(order.shippingCost || 0)}
                  </span>
                </div>
                <div className="flex justify-between items-baseline pt-3 border-t border-stone-200 mt-3">
                  <span className="text-xs tracking-wide font-semibold text-stone-900">
                    Total
                  </span>
                  <span className="text-2xl font-semibold text-stone-900 tabular-nums">
                    ৳{formatPrice(order.totalPrice)}
                  </span>
                </div>
              </div>

              {/* Payment method badge */}
              <div className="mt-5 bg-amber-50/60 border border-amber-200/60 px-4 py-3 flex items-center gap-3">
                <Wallet className="h-5 w-5 text-amber-700 flex-shrink-0" />
                <div>
                  <p className="text-xs tracking-wide text-amber-700 font-semibold">
                    Payment Method
                  </p>
                  <p className="text-sm text-stone-700 font-medium">
                    Cash on Delivery
                  </p>
                </div>
              </div>

              {/* Trust */}
              <div className="mt-6 pt-6 border-t border-stone-200 space-y-2.5">
                <div className="flex items-center gap-2.5 text-xs text-stone-600">
                  <Shield className="h-3.5 w-3.5 text-amber-700 flex-shrink-0" />
                  Secure checkout — 256-bit SSL
                </div>
                <div className="flex items-center gap-2.5 text-xs text-stone-600">
                  <Truck className="h-3.5 w-3.5 text-amber-700 flex-shrink-0" />
                  Fast & reliable delivery
                </div>
                <div className="flex items-center gap-2.5 text-xs text-stone-600">
                  <CheckCircle2 className="h-3.5 w-3.5 text-amber-700 flex-shrink-0" />
                  Pay only when you receive
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ====== MOBILE STICKY ACTION BAR ====== */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#14120d] border-t border-amber-900/40">
        <div
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              "radial-gradient(circle at 50% 0%, rgba(217, 168, 79, 0.15), transparent 70%)",
          }}
        />
        <div className="relative z-10 px-3 py-3 flex items-center gap-2">
          <div className="flex-shrink-0 pr-2 border-r border-amber-900/30">
            <p className="text-xs tracking-wide text-amber-300/60">
              Total
            </p>
            <p className="text-base font-semibold text-white tabular-nums">
              ৳{formatPrice(order.totalPrice)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => router.back()}
            className="flex items-center justify-center gap-1.5 py-3 px-4 border border-amber-700/40 text-amber-100 text-[13px] font-semibold tracking-wide"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handlePayment}
            disabled={isProcessing}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-amber-500 text-stone-900 text-[13px] font-semibold tracking-wide disabled:bg-stone-700 disabled:text-stone-400 disabled:cursor-not-allowed transition-colors"
          >
            {isProcessing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <Check className="h-3.5 w-3.5" />
                Confirm COD
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}