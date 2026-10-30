// app/checkout/page.jsx
"use client";
import { useState, useEffect, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShoppingCart,
  CreditCard,
  Truck,
  Shield,
  ArrowLeft,
  ArrowRight,
  Check,
  AlertCircle,
  Lock,
  Package,
  Loader2,
  User,
  Mail,
  Phone,
  MapPin,
  Home,
  Globe,
  Hash,
  Tag,
  Minus,
  Plus,
  Clock,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "@studio-freight/lenis";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

// ============ SKELETON ============
const CheckoutSkeleton = () => (
  <div className="bg-stone-50 min-h-screen">
    <div className="h-14 bg-[#0c0904]" />
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="h-4 w-20 bg-stone-200 animate-pulse mb-6" />
      <div className="h-10 w-48 bg-stone-200 animate-pulse mb-8" />
      <div className="h-12 w-full bg-stone-200 animate-pulse mb-8" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="h-32 bg-stone-200 animate-pulse" />
          <div className="h-48 bg-stone-200 animate-pulse" />
        </div>
        <div className="h-96 bg-stone-200 animate-pulse" />
      </div>
    </div>
  </div>
);

// ============ ICON INPUT FIELD ============
const IconField = ({
  label,
  name,
  value,
  onChange,
  type = "text",
  required = true,
  placeholder,
  full = false,
  icon: Icon,
  autoComplete,
}) => (
  <div className={full ? "md:col-span-2" : ""}>
    <label
      htmlFor={name}
      className="block text-[10px] uppercase tracking-[0.2em] text-stone-500 mb-2"
    >
      {label} {required && <span className="text-amber-700">*</span>}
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
        placeholder={placeholder}
        required={required}
        autoComplete={autoComplete}
        className={`w-full ${
          Icon ? "pl-11" : "pl-4"
        } pr-4 py-3.5 bg-stone-50 border border-stone-200 rounded-none focus:outline-none focus:border-amber-500 focus:bg-white text-sm transition-all placeholder-stone-400`}
      />
    </div>
  </div>
);

// ============ STEP INDICATOR ============
const StepIndicator = ({ step }) => {
  const steps = [
    { num: 1, label: "Shipping", icon: MapPin },
    { num: 2, label: "Payment", icon: CreditCard },
    { num: 3, label: "Done", icon: Check },
  ];

  return (
    <div className="mb-8 md:mb-12">
      {/* Mobile compact version */}
      <div className="md:hidden">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] uppercase tracking-[0.2em] text-amber-700 font-semibold">
            Step {step} of 3
          </span>
          <span className="text-[10px] uppercase tracking-[0.2em] text-stone-500">
            {steps[step - 1]?.label}
          </span>
        </div>
        <div className="h-1 bg-stone-200 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-amber-500 to-amber-400 transition-all duration-700 ease-out"
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>
      </div>

      {/* Desktop version */}
      <div className="hidden md:flex items-center">
        {steps.map((s, i) => {
          const isActive = step === s.num;
          const isDone = step > s.num;
          const StepIcon = s.icon;
          return (
            <div
              key={s.num}
              className={`flex items-center ${i < steps.length - 1 ? "flex-1" : ""}`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center border-2 transition-all duration-500 ${
                    isDone
                      ? "border-amber-500 bg-amber-500 text-stone-900"
                      : isActive
                      ? "border-stone-900 bg-stone-900 text-white"
                      : "border-stone-300 bg-white text-stone-400"
                  }`}
                >
                  {isDone ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <StepIcon className="h-4 w-4" />
                  )}
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] uppercase tracking-[0.25em] text-stone-400">
                    Step {s.num}
                  </span>
                  <span
                    className={`text-[11px] uppercase tracking-[0.2em] font-semibold transition-colors duration-300 ${
                      isActive || isDone ? "text-stone-900" : "text-stone-400"
                    }`}
                  >
                    {s.label}
                  </span>
                </div>
              </div>
              {i < steps.length - 1 && (
                <div
                  className={`flex-1 h-px mx-4 md:mx-6 transition-colors duration-500 ${
                    step > s.num ? "bg-amber-500" : "bg-stone-200"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ============ MAIN COMPONENT ============
const CheckoutPage = () => {
  const [cart, setCart] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [step, setStep] = useState(1);
  const [shippingInfo, setShippingInfo] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
    country: "Bangladesh",
    notes: "",
  });
  const [paymentMethod, setPaymentMethod] = useState("sslcommerz");
  const [order, setOrder] = useState(null);
  const [promoCode, setPromoCode] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState("");
  const [discount, setDiscount] = useState(0);
  const [touched, setTouched] = useState({});
  const router = useRouter();
  const pageRef = useRef(null);
  const confirmationRef = useRef(null);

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

  // ---------- Fetch cart ----------
  useEffect(() => {
    const fetchCart = async () => {
      try {
        const userId = localStorage.getItem("userId") || "guest-user";
        const response = await fetch(`/api/cart?userId=${userId}`);
        const data = await response.json();

        if (!response.ok) throw new Error(data.message || "Failed to fetch cart");

        if (data.success && data.data) {
          setCart(data.data);
        } else {
          setCart({ items: [], totalPrice: 0 });
        }
      } catch (err) {
        console.error("Error fetching cart:", err);
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCart();
  }, []);

  // ---------- Entrance animations ----------
  useEffect(() => {
    if (isLoading || !cart) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from("[data-banner]", { y: 20, opacity: 0, duration: 0.6 })
        .from("[data-title]", { y: 30, opacity: 0, duration: 0.7 }, "-=0.3")
        .from("[data-steps]", { y: 20, opacity: 0, duration: 0.6 }, "-=0.4")
        .from(
          "[data-main] > *",
          { y: 30, opacity: 0, duration: 0.6, stagger: 0.08 },
          "-=0.4"
        )
        .from(
          "[data-summary] > *",
          { y: 30, opacity: 0, duration: 0.6, stagger: 0.06 },
          "-=0.6"
        );
    }, pageRef);
    return () => ctx.revert();
  }, [isLoading, cart, step]);

  // ---------- Confirmation animation ----------
  useEffect(() => {
    if (step !== 3 || !confirmationRef.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from("[data-check-circle]", {
        scale: 0,
        opacity: 0,
        duration: 0.6,
        ease: "back.out(1.7)",
      })
        .from("[data-check-icon]", {
          scale: 0,
          duration: 0.4,
          ease: "back.out(2)",
        })
        .from("[data-confirm-eyebrow]", { y: 20, opacity: 0, duration: 0.5 })
        .from("[data-confirm-title]", { y: 20, opacity: 0, duration: 0.6 }, "-=0.3")
        .from("[data-confirm-desc]", { y: 20, opacity: 0, duration: 0.6 }, "-=0.4")
        .from("[data-order-id]", { y: 20, opacity: 0, duration: 0.6 }, "-=0.4")
        .from("[data-redirect]", { opacity: 0, duration: 0.6 }, "-=0.3");

      // Animated ring
      gsap.to("[data-check-ring]", {
        scale: 1.3,
        opacity: 0,
        duration: 1.5,
        repeat: -1,
        ease: "power2.out",
      });
    }, confirmationRef);
    return () => ctx.revert();
  }, [step]);

  // ---------- Handlers ----------
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setShippingInfo((prev) => ({ ...prev, [name]: value }));
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const validateField = (name, value) => {
    if (!value?.trim()) return "Required";
    if (name === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
      return "Invalid email";
    if (name === "phone" && !/^[+\d\s-]{10,}$/.test(value))
      return "Invalid phone";
    return "";
  };

  const validateShippingInfo = () => {
    const required = ["name", "email", "phone", "address", "city", "postalCode"];
    const errors = {};
    required.forEach((field) => {
      const err = validateField(field, shippingInfo[field]);
      if (err) errors[field] = err;
    });

    setTouched(
      required.reduce((acc, f) => ({ ...acc, [f]: true }), {})
    );

    if (Object.keys(errors).length > 0) {
      setError("Please complete all required fields correctly");
      return false;
    }
    setError(null);
    return true;
  };

  const handleCreateOrder = async () => {
    if (!validateShippingInfo()) return;

    setIsProcessing(true);
    setError(null);

    try {
      const userId = localStorage.getItem("userId") || "guest-user";

      const orderResponse = await fetch("/api/manage-my-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          items: cart.items,
          shippingAddress: shippingInfo,
          ...(promoApplied && { promoCode, discount }),
        }),
      });

      const orderData = await orderResponse.json();

      if (!orderResponse.ok)
        throw new Error(orderData.message || "Failed to create order");

      if (!orderData.success || !orderData.data || !orderData.data._id)
        throw new Error("Invalid order data received");

      setOrder(orderData.data);
      setStep(2);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      console.error("Error creating order:", err);
      setError(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePayment = async () => {
    setIsProcessing(true);
    setError(null);

    try {
      const paymentResponse = await fetch("/api/sslcommerz/init", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: order._id,
          amount: finalTotal,
          customerInfo: shippingInfo,
        }),
      });

      const paymentData = await paymentResponse.json();

      if (!paymentResponse.ok || !paymentData.success)
        throw new Error(paymentData.message || "Failed to initialize payment");

      setStep(3);
      window.scrollTo({ top: 0, behavior: "smooth" });

      setTimeout(() => {
        window.location.href = paymentData.paymentUrl;
      }, 2000);
    } catch (err) {
      console.error("Error processing payment:", err);
      setError(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const applyPromo = () => {
    setPromoError("");
    if (!promoCode.trim()) {
      setPromoError("Enter a code");
      return;
    }
    // Mock promo logic — replace with your API call
    if (promoCode.toUpperCase() === "WELCOME10") {
      setDiscount(cart.totalPrice * 0.1);
      setPromoApplied(true);
    } else if (promoCode.toUpperCase() === "MRIMPERIAL15") {
      setDiscount(cart.totalPrice * 0.15);
      setPromoApplied(true);
    } else {
      setPromoError("Invalid code");
      setPromoApplied(false);
      setDiscount(0);
    }
  };

  const removePromo = () => {
    setPromoCode("");
    setPromoApplied(false);
    setDiscount(0);
    setPromoError("");
  };

  // ---------- States ----------
  if (isLoading) return <CheckoutSkeleton />;

  if (error && !cart) {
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
            Something went wrong
          </h3>
          <p className="text-stone-500 mb-8 text-sm">{error}</p>
          <Link
            href="/manage-add-to-cart"
            className="inline-flex items-center gap-2 px-6 py-3 bg-stone-900 text-white text-xs font-semibold uppercase tracking-widest hover:bg-amber-500 hover:text-stone-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Cart
          </Link>
        </div>
      </div>
    );
  }

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <div className="bg-stone-50 min-h-screen flex items-center justify-center px-4">
        <div className="text-center py-12 px-6 max-w-md">
          <div className="w-20 h-20 rounded-full bg-stone-100 flex items-center justify-center mb-6 border border-stone-200">
            <ShoppingCart className="w-9 h-9 text-stone-400" />
          </div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-amber-700 mb-2">
            Empty Cart
          </p>
          <h3 className="text-xl font-medium text-stone-900 mb-3">
            Your cart is empty
          </h3>
          <p className="text-stone-500 mb-8 text-sm">
            Add some products to your cart before checking out.
          </p>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 px-6 py-3 bg-stone-900 text-white text-xs font-semibold uppercase tracking-widest hover:bg-amber-500 hover:text-stone-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  // ---------- Computed ----------
  const formatPrice = (val) =>
    typeof val === "string" ? parseFloat(val).toFixed(2) : (val || 0).toFixed(2);

  const subtotal = cart.totalPrice || 0;
  const shippingCost = subtotal >= 2000 ? 0 : 60;
  const finalTotal = Math.max(0, subtotal - discount + shippingCost);

  // Estimated delivery date (5-7 days from now)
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

  const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div ref={pageRef} className="bg-stone-50 min-h-screen pb-24 md:pb-0">
      {/* ====== DARK GOLD BANNER ====== */}
      <div className="relative bg-[#0c0904] pt-20 md:pt-24 overflow-hidden">
        {/* Gold glow */}
        <div
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              "radial-gradient(circle at 20% 30%, rgba(217, 168, 79, 0.15), transparent 50%), radial-gradient(circle at 80% 70%, rgba(180, 130, 50, 0.1), transparent 55%)",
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

        <div
          data-banner
          className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-6 md:pb-10"
        >
          {/* Breadcrumb */}
          <ol className="flex items-center gap-2 text-[10px] md:text-[11px] uppercase tracking-[0.2em] md:tracking-[0.25em] text-amber-300/60 mb-6 md:mb-8">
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
            <li className="text-amber-200">Checkout</li>
          </ol>

          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] md:text-[11px] uppercase tracking-[0.25em] md:tracking-[0.3em] text-amber-400 mb-2">
                Complete Your Order
              </p>
              <h1
                data-title
                className="text-3xl md:text-5xl font-semibold uppercase tracking-tight text-white"
              >
                Checkout<span className="text-amber-400">.</span>
              </h1>
            </div>
            <button
              onClick={() => router.back()}
              className="hidden md:flex items-center gap-1.5 text-[11px] uppercase tracking-[0.25em] text-amber-300/70 hover:text-amber-200 transition-colors flex-shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
          </div>
        </div>
      </div>

      {/* ====== MAIN CONTENT ====== */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 md:py-14">
        <div data-steps>
          <StepIndicator step={step} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-10">
          {/* ===== MAIN CONTENT (LEFT) ===== */}
          <div data-main className="lg:col-span-2 space-y-6">
            {/* Step 1: Shipping Information */}
            {step === 1 && (
              <div className="bg-white border border-stone-200 p-5 md:p-10">
                <div className="mb-6 md:mb-8 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.25em] text-amber-700 mb-2">
                      Step 01 — Shipping
                    </p>
                    <h2 className="text-xl md:text-2xl font-semibold text-stone-900">
                      Where should we send it?
                    </h2>
                  </div>
                  <div className="hidden md:flex h-10 w-10 items-center justify-center bg-amber-50 border border-amber-200">
                    <Truck className="h-4 w-4 text-amber-700" />
                  </div>
                </div>

                {error && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 mb-6 flex items-center gap-2 text-sm">
                    <AlertCircle className="h-4 w-4 flex-shrink-0" />
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
                  <IconField
                    label="Full Name"
                    name="name"
                    value={shippingInfo.name}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    placeholder="John Doe"
                    icon={User}
                    autoComplete="name"
                  />
                  <IconField
                    label="Email Address"
                    name="email"
                    type="email"
                    value={shippingInfo.email}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    placeholder="you@example.com"
                    icon={Mail}
                    autoComplete="email"
                  />
                  <IconField
                    label="Phone Number"
                    name="phone"
                    type="tel"
                    value={shippingInfo.phone}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    placeholder="+8801XXXXXXXXX"
                    icon={Phone}
                    autoComplete="tel"
                  />
                  <IconField
                    label="Postal Code"
                    name="postalCode"
                    value={shippingInfo.postalCode}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    placeholder="1207"
                    icon={Hash}
                    autoComplete="postal-code"
                  />
                  <IconField
                    label="Street Address"
                    name="address"
                    value={shippingInfo.address}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    placeholder="House #, Road #, Area"
                    icon={Home}
                    full
                    autoComplete="street-address"
                  />
                  <IconField
                    label="City"
                    name="city"
                    value={shippingInfo.city}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    placeholder="Dhaka"
                    icon={MapPin}
                    autoComplete="address-level2"
                  />
                  <IconField
                    label="Country"
                    name="country"
                    value={shippingInfo.country}
                    onChange={handleInputChange}
                    icon={Globe}
                    autoComplete="country-name"
                  />

                  {/* Order notes */}
                  <div className="md:col-span-2">
                    <label
                      htmlFor="notes"
                      className="block text-[10px] uppercase tracking-[0.2em] text-stone-500 mb-2"
                    >
                      Order Notes <span className="text-stone-400">(optional)</span>
                    </label>
                    <textarea
                      id="notes"
                      name="notes"
                      value={shippingInfo.notes}
                      onChange={handleInputChange}
                      rows="2"
                      placeholder="Special delivery instructions..."
                      className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-none focus:outline-none focus:border-amber-500 focus:bg-white text-sm transition-all resize-none placeholder-stone-400"
                    />
                  </div>
                </div>

                {/* Estimated delivery */}
                <div className="mt-6 bg-amber-50/60 border border-amber-200/60 px-4 py-3 flex items-center gap-3">
                  <Clock className="h-5 w-5 text-amber-700 flex-shrink-0" />
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.25em] text-amber-700 font-semibold">
                      Estimated Delivery
                    </p>
                    <p className="text-sm text-stone-700 font-medium">
                      {formatDateRange(deliveryStart, deliveryEnd)}
                    </p>
                  </div>
                </div>

                {/* Trust badges — mobile compact */}
                <div className="mt-6 pt-6 border-t border-stone-200 grid grid-cols-3 gap-3 md:hidden">
                  {[
                    { icon: Truck, title: "Free Ship" },
                    { icon: Lock, title: "Secure" },
                    { icon: Package, title: "Safe Pack" },
                  ].map((t) => {
                    const Icon = t.icon;
                    return (
                      <div
                        key={t.title}
                        className="flex flex-col items-center text-center"
                      >
                        <div className="flex h-9 w-9 items-center justify-center bg-amber-50 text-amber-700 mb-1.5">
                          <Icon className="h-4 w-4" />
                        </div>
                        <span className="text-[10px] font-semibold text-stone-900 uppercase tracking-wider">
                          {t.title}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Trust badges — desktop */}
                <div className="mt-8 pt-6 border-t border-stone-200 hidden md:grid grid-cols-3 gap-3">
                  {[
                    { icon: Truck, title: "Free Shipping", desc: "Orders over ৳2,000" },
                    { icon: Lock, title: "Secure Checkout", desc: "SSL encrypted" },
                    { icon: Package, title: "Secure Packaging", desc: "Damage-free" },
                  ].map((t) => {
                    const Icon = t.icon;
                    return (
                      <div
                        key={t.title}
                        className="flex flex-col items-center text-center"
                      >
                        <div className="flex h-10 w-10 items-center justify-center bg-amber-50 text-amber-700 mb-2">
                          <Icon className="h-4 w-4" />
                        </div>
                        <h4 className="text-[11px] font-semibold text-stone-900 uppercase tracking-wider mb-0.5">
                          {t.title}
                        </h4>
                        <p className="text-[10px] text-stone-500">{t.desc}</p>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop CTA */}
                <div className="mt-8 hidden md:flex justify-end">
                  <button
                    onClick={handleCreateOrder}
                    disabled={isProcessing}
                    className="group inline-flex items-center gap-3 px-8 py-4 bg-amber-500 text-stone-900 text-xs font-semibold uppercase tracking-[0.2em] hover:bg-amber-400 disabled:bg-stone-200 disabled:text-stone-400 disabled:cursor-not-allowed transition-colors"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        Continue to Payment
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Payment Method */}
            {step === 2 && (
              <div className="bg-white border border-stone-200 p-5 md:p-10">
                <div className="mb-6 md:mb-8 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.25em] text-amber-700 mb-2">
                      Step 02 — Payment
                    </p>
                    <h2 className="text-xl md:text-2xl font-semibold text-stone-900">
                      Choose your payment method
                    </h2>
                  </div>
                  <div className="hidden md:flex h-10 w-10 items-center justify-center bg-amber-50 border border-amber-200">
                    <CreditCard className="h-4 w-4 text-amber-700" />
                  </div>
                </div>

                {error && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 mb-6 flex items-center gap-2 text-sm">
                    <AlertCircle className="h-4 w-4 flex-shrink-0" />
                    {error}
                  </div>
                )}

                <div className="space-y-3">
                  {/* SSLCommerz — selected */}
                  <label
                    className={`block border-2 p-4 md:p-5 cursor-pointer transition-all duration-300 ${
                      paymentMethod === "sslcommerz"
                        ? "border-amber-500 bg-amber-50/40"
                        : "border-stone-200 hover:border-stone-400"
                    }`}
                  >
                    <div className="flex items-center gap-3 md:gap-4">
                      <input
                        type="radio"
                        id="sslcommerz"
                        name="paymentMethod"
                        value="sslcommerz"
                        checked={paymentMethod === "sslcommerz"}
                        onChange={() => setPaymentMethod("sslcommerz")}
                        className="sr-only"
                      />
                      <div
                        className={`flex h-5 w-5 items-center justify-center rounded-full border-2 transition-colors flex-shrink-0 ${
                          paymentMethod === "sslcommerz"
                            ? "border-amber-500"
                            : "border-stone-300"
                        }`}
                      >
                        {paymentMethod === "sslcommerz" && (
                          <div className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                        )}
                      </div>
                      <div className="flex h-10 w-10 md:h-12 md:w-12 items-center justify-center bg-stone-900 text-white flex-shrink-0">
                        <CreditCard className="h-4 w-4 md:h-5 md:w-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-sm font-semibold text-stone-900">
                            SSLCommerz
                          </h3>
                          <span className="text-[9px] uppercase tracking-wider bg-emerald-100 text-emerald-700 px-1.5 py-0.5 font-semibold">
                            Recommended
                          </span>
                        </div>
                        <p className="text-xs text-stone-500 mt-1">
                          Credit card, mobile banking, internet banking & more
                        </p>
                      </div>
                    </div>

                    {/* Expanded payment icons when selected */}
                    {paymentMethod === "sslcommerz" && (
                      <div className="mt-4 ml-12 flex flex-wrap gap-1.5 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        {["VISA", "MASTER", "bKash", "NAGAD", "Rocket", "DBBL"].map(
                          (p) => (
                            <span
                              key={p}
                              className="px-2 py-1 text-[9px] font-bold uppercase tracking-wider bg-stone-100 border border-stone-200 text-stone-600"
                            >
                              {p}
                            </span>
                          )
                        )}
                      </div>
                    )}
                  </label>

                  {/* Cash on Delivery — disabled placeholder */}
                  <div className="border-2 border-stone-200 p-4 md:p-5 opacity-60 cursor-not-allowed">
                    <div className="flex items-center gap-3 md:gap-4">
                      <div className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-stone-300 flex-shrink-0" />
                      <div className="flex h-10 w-10 md:h-12 md:w-12 items-center justify-center bg-stone-200 text-stone-500 flex-shrink-0">
                        <Package className="h-4 w-4 md:h-5 md:w-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-semibold text-stone-500">
                            Cash on Delivery
                          </h3>
                          <span className="text-[9px] uppercase tracking-wider bg-stone-200 text-stone-500 px-1.5 py-0.5 font-semibold">
                            Coming Soon
                          </span>
                        </div>
                        <p className="text-xs text-stone-400 mt-1">
                          Pay with cash when your order arrives
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Security note */}
                <div className="mt-6 flex items-start gap-3 bg-stone-50 border border-stone-200 px-4 py-3">
                  <Shield className="h-4 w-4 text-amber-700 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-stone-600 leading-relaxed">
                    Your payment is processed on SSLCommerz's secure
                    infrastructure. We never store your card details. All
                    transactions are 256-bit SSL encrypted.
                  </p>
                </div>

                {/* Order recap */}
                <div className="mt-6 pt-6 border-t border-stone-200">
                  <p className="text-[10px] uppercase tracking-[0.25em] text-stone-500 mb-3">
                    Shipping To
                  </p>
                  <div className="text-sm text-stone-700 space-y-0.5">
                    <p className="font-medium text-stone-900">
                      {shippingInfo.name}
                    </p>
                    <p className="text-stone-600">{shippingInfo.address}</p>
                    <p className="text-stone-600">
                      {shippingInfo.city}, {shippingInfo.postalCode}
                    </p>
                    <p className="text-stone-600">{shippingInfo.country}</p>
                    <p className="text-stone-500 text-xs mt-2">
                      {shippingInfo.phone} · {shippingInfo.email}
                    </p>
                  </div>
                </div>

                {/* Desktop CTAs */}
                <div className="mt-8 hidden md:flex justify-between gap-3">
                  <button
                    onClick={() => setStep(1)}
                    className="inline-flex items-center justify-center gap-2 px-6 py-4 border border-stone-300 text-stone-700 text-xs font-semibold uppercase tracking-[0.2em] hover:bg-stone-100 transition-colors"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Shipping
                  </button>
                  <button
                    onClick={handlePayment}
                    disabled={isProcessing}
                    className="group inline-flex items-center justify-center gap-2 px-8 py-4 bg-stone-900 text-white text-xs font-semibold uppercase tracking-[0.2em] hover:bg-amber-500 hover:text-stone-900 disabled:bg-stone-200 disabled:text-stone-400 disabled:cursor-not-allowed transition-colors"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Lock className="h-4 w-4" />
                        Pay ৳{formatPrice(finalTotal)}
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Confirmation */}
            {step === 3 && (
              <div
                ref={confirmationRef}
                className="bg-white border border-stone-200 p-6 md:p-12 relative overflow-hidden"
              >
                {/* Background glow */}
                <div
                  className="pointer-events-none absolute inset-0 z-0"
                  style={{
                    background:
                      "radial-gradient(circle at 50% 30%, rgba(217, 168, 79, 0.08), transparent 60%)",
                  }}
                />

                <div className="relative z-10 text-center">
                  {/* Animated check */}
                  <div className="relative w-24 h-24 mx-auto mb-6">
                    {/* Pulsing ring */}
                    <div
                      data-check-ring
                      className="absolute inset-0 rounded-full border-2 border-amber-500"
                    />
                    {/* Static ring */}
                    <div
                      data-check-circle
                      className="relative w-24 h-24 rounded-full bg-amber-50 flex items-center justify-center border-2 border-amber-500"
                    >
                      <Check
                        data-check-icon
                        className="h-10 w-10 text-amber-600"
                        strokeWidth={3}
                      />
                    </div>
                  </div>

                  <p
                    data-confirm-eyebrow
                    className="text-[11px] uppercase tracking-[0.3em] text-amber-700 mb-3"
                  >
                    Order Confirmed
                  </p>
                  <h2
                    data-confirm-title
                    className="text-2xl md:text-3xl font-semibold text-stone-900 mb-3"
                  >
                    Order Created Successfully
                  </h2>
                  <p
                    data-confirm-desc
                    className="text-stone-500 mb-8 max-w-md mx-auto text-sm md:text-base leading-relaxed"
                  >
                    Your order has been placed successfully. You'll be redirected
                    to SSLCommerz to complete your payment shortly.
                  </p>

                  <div
                    data-order-id
                    className="inline-block bg-stone-50 border border-stone-200 px-6 py-4 mb-8"
                  >
                    <p className="text-[10px] uppercase tracking-[0.25em] text-stone-500 mb-1">
                      Order ID
                    </p>
                    <p className="font-mono font-semibold text-stone-900 text-sm">
                      {order?._id}
                    </p>
                  </div>

                  <div
                    data-redirect
                    className="flex items-center justify-center gap-2 text-xs text-stone-500"
                  >
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span className="uppercase tracking-widest">
                      Redirecting to payment...
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ===== ORDER SUMMARY (RIGHT) ===== */}
          <div data-summary className="lg:col-span-1">
            <div className="bg-white border border-stone-200 p-5 md:p-8 lg:sticky lg:top-24">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.25em] text-amber-700 mb-1">
                    Your Cart
                  </p>
                  <h2 className="text-xl font-semibold text-stone-900">
                    Order Summary
                  </h2>
                </div>
                <Link
                  href="/manage-add-to-cart"
                  className="text-[10px] uppercase tracking-[0.2em] text-stone-500 hover:text-amber-700 transition-colors"
                >
                  Edit
                </Link>
              </div>

              {/* Item count badge */}
              <div className="flex items-center gap-2 mb-4 pb-4 border-b border-stone-200">
                <div className="flex h-8 w-8 items-center justify-center bg-amber-50 text-amber-700 border border-amber-200">
                  <Package className="h-4 w-4" />
                </div>
                <span className="text-xs uppercase tracking-widest text-stone-600 font-semibold">
                  {itemCount} {itemCount === 1 ? "Item" : "Items"}
                </span>
              </div>

              {/* Items */}
              <div className="space-y-3 mb-5 max-h-80 overflow-y-auto pr-1">
                {cart.items.map((item, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="relative w-14 h-14 bg-stone-100 overflow-hidden flex-shrink-0 border border-stone-200">
                      <img
                        src={
                          item.imageUrl ||
                          `https://picsum.photos/seed/${item.productId}/100/100.jpg`
                        }
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute -top-1 -right-1 bg-stone-900 text-white text-[9px] font-semibold w-5 h-5 rounded-full flex items-center justify-center tabular-nums">
                        {item.quantity}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-xs font-medium text-stone-900 line-clamp-1">
                        {item.name}
                      </h3>
                      <p className="text-[10px] text-stone-500 uppercase tracking-wider mt-0.5">
                        ৳{formatPrice(item.price)} each
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-sm font-semibold text-stone-900 tabular-nums">
                        ৳{formatPrice(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Promo code */}
              {!promoApplied ? (
                <div className="mb-5 pb-5 border-b border-stone-200">
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-stone-500 mb-2">
                    Promo Code
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-stone-400" />
                      <input
                        type="text"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), applyPromo())}
                        placeholder="Enter code"
                        className="w-full pl-9 pr-3 py-2.5 bg-stone-50 border border-stone-200 rounded-none focus:outline-none focus:border-amber-500 text-sm uppercase tracking-wider placeholder-stone-400 placeholder:normal-case placeholder:tracking-normal"
                      />
                    </div>
                    <button
                      onClick={applyPromo}
                      className="px-4 py-2.5 bg-stone-900 text-white text-[10px] uppercase tracking-widest font-semibold hover:bg-amber-500 hover:text-stone-900 transition-colors"
                    >
                      Apply
                    </button>
                  </div>
                  {promoError && (
                    <p className="mt-2 text-[10px] uppercase tracking-wider text-rose-600">
                      {promoError}
                    </p>
                  )}
                  <p className="mt-2 text-[10px] text-stone-400">
                    Try <span className="font-mono font-semibold">WELCOME10</span> or{" "}
                    <span className="font-mono font-semibold">MRIMPERIAL15</span>
                  </p>
                </div>
              ) : (
                <div className="mb-5 pb-5 border-b border-stone-200">
                  <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                      <span className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">
                        {promoCode}
                      </span>
                    </div>
                    <button
                      onClick={removePromo}
                      className="text-[10px] uppercase tracking-wider text-stone-500 hover:text-rose-600 transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              )}

              {/* Totals */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-stone-600">Subtotal</span>
                  <span className="text-stone-900 font-medium tabular-nums">
                    ৳{formatPrice(subtotal)}
                  </span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-emerald-700 flex items-center gap-1.5">
                      <Sparkles className="h-3 w-3" />
                      Discount
                    </span>
                    <span className="text-emerald-700 font-medium tabular-nums">
                      −৳{formatPrice(discount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-stone-600">Shipping</span>
                  {shippingCost === 0 ? (
                    <span className="text-emerald-700 font-medium uppercase tracking-wider text-xs">
                      Free
                    </span>
                  ) : (
                    <span className="text-stone-900 font-medium tabular-nums">
                      ৳{formatPrice(shippingCost)}
                    </span>
                  )}
                </div>
                <div className="flex justify-between items-baseline pt-3 border-t border-stone-200 mt-3">
                  <span className="text-xs uppercase tracking-[0.2em] font-semibold text-stone-900">
                    Total
                  </span>
                  <span className="text-2xl font-semibold text-stone-900 tabular-nums">
                    ৳{formatPrice(finalTotal)}
                  </span>
                </div>
              </div>

              {/* Trust */}
              <div className="mt-6 pt-6 border-t border-stone-200 space-y-2.5">
                <div className="flex items-center gap-2.5 text-xs text-stone-600">
                  <Truck className="h-3.5 w-3.5 text-amber-700 flex-shrink-0" />
                  Free shipping on orders over ৳2,000
                </div>
                <div className="flex items-center gap-2.5 text-xs text-stone-600">
                  <Shield className="h-3.5 w-3.5 text-amber-700 flex-shrink-0" />
                  Secure payment via SSLCommerz
                </div>
                <div className="flex items-center gap-2.5 text-xs text-stone-600">
                  <Lock className="h-3.5 w-3.5 text-amber-700 flex-shrink-0" />
                  256-bit SSL encrypted checkout
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ====== MOBILE STICKY ACTION BAR ====== */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0c0904] border-t border-amber-900/40">
        <div
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              "radial-gradient(circle at 50% 0%, rgba(217, 168, 79, 0.15), transparent 70%)",
          }}
        />
        <div className="relative z-10 px-3 py-3 flex items-center gap-2">
          <div className="flex-shrink-0 pr-2 border-r border-amber-900/30">
            <p className="text-[9px] uppercase tracking-widest text-amber-300/60">
              Total
            </p>
            <p className="text-base font-semibold text-white tabular-nums">
              ৳{formatPrice(finalTotal)}
            </p>
          </div>

          {step === 1 && (
            <button
              onClick={handleCreateOrder}
              disabled={isProcessing}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-amber-500 text-stone-900 text-[11px] font-semibold uppercase tracking-[0.15em] disabled:bg-stone-700 disabled:text-stone-400 disabled:cursor-not-allowed transition-colors"
            >
              {isProcessing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  Continue
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          )}

          {step === 2 && (
            <>
              <button
                onClick={() => setStep(1)}
                className="flex items-center justify-center gap-1.5 py-3 px-4 border border-amber-700/40 text-amber-100 text-[11px] font-semibold uppercase tracking-[0.15em]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={handlePayment}
                disabled={isProcessing}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-amber-500 text-stone-900 text-[11px] font-semibold uppercase tracking-[0.15em] disabled:bg-stone-700 disabled:text-stone-400 disabled:cursor-not-allowed transition-colors"
              >
                {isProcessing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Lock className="h-3.5 w-3.5" />
                    Pay ৳{formatPrice(finalTotal)}
                  </>
                )}
              </button>
            </>
          )}

          {step === 3 && (
            <div className="flex-1 flex items-center justify-center gap-2 py-3 text-amber-300 text-[11px] font-semibold uppercase tracking-[0.15em]">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Redirecting...
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;