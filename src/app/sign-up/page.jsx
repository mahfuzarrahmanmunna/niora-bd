"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn, getSession } from "next-auth/react";
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  Loader2,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Check,
  Shield,
  Sparkles,
  Crown,
  Package,
  Truck,
  Gift,
} from "lucide-react";
import gsap from "gsap";

export default function RegisterPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    agreeToTerms: false,
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [registerError, setRegisterError] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);

  const pageRef = useRef(null);

  // ---------- Check existing session ----------
  useEffect(() => {
    const checkSession = async () => {
      const session = await getSession();
      if (session) {
        if (session.user.role === "admin") {
          router.push("/dashboard");
        } else {
          router.push("/");
        }
      }
    };
    checkSession();
  }, [router]);

  // ---------- Entrance animations ----------
  useEffect(() => {
    if (!pageRef.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from("[data-hero-eyebrow]", { y: 20, opacity: 0, duration: 0.6 })
        .from(
          "[data-hero-title] span",
          {
            yPercent: 120,
            opacity: 0,
            duration: 0.9,
            stagger: 0.08,
            ease: "power4.out",
          },
          "-=0.3"
        )
        .from("[data-hero-desc]", { y: 20, opacity: 0, duration: 0.6 }, "-=0.4")
        .from(
          "[data-hero-feature]",
          { x: -20, opacity: 0, duration: 0.5, stagger: 0.1 },
          "-=0.3"
        )
        .from("[data-form-card]", { y: 30, opacity: 0, duration: 0.8 }, "-=0.6")
        .from(
          "[data-form-field]",
          { y: 20, opacity: 0, duration: 0.5, stagger: 0.06 },
          "-=0.4"
        )
        .from("[data-form-submit]", { y: 20, opacity: 0, duration: 0.5 }, "-=0.2")
        .from("[data-form-footer]", { opacity: 0, duration: 0.6 }, "-=0.2");
    }, pageRef);
    return () => ctx.revert();
  }, []);

  // ---------- Handlers ----------
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (registerError) {
      setRegisterError("");
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name) {
      newErrors.name = "Full name is required.";
    } else if (formData.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters.";
    }
    if (!formData.email) {
      newErrors.email = "Email is required.";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email is invalid.";
    }
    if (!formData.password) {
      newErrors.password = "Password is required.";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters.";
    }
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password.";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match.";
    }
    if (!formData.agreeToTerms) {
      newErrors.agreeToTerms = "You must agree to the terms and conditions.";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ✅ FIXED: getSession() runs INSIDE the setTimeout to avoid the race condition
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    setRegisterError("");

    try {
      // 1. Register the user
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Registration failed");
      }

      // 2. Auto-login after successful registration
      const loginResult = await signIn("credentials", {
        redirect: false,
        email: formData.email,
        password: formData.password,
      });

      if (!loginResult || loginResult.error) {
        // Registration worked but auto-login failed → send to sign-in page
        setShowSuccess(true);
        setIsLoading(false);
        setTimeout(() => {
          router.push("/sign-in");
        }, 1200);
        return;
      }

      // 3. Success state
      setShowSuccess(true);
      setIsLoading(false);

      // 4. Wait for the session cookie to be committed, then route by role
      setTimeout(async () => {
        const session = await getSession();
        if (session?.user?.role === "admin") {
          router.push("/dashboard");
        } else {
          router.push("/");
        }
      }, 800);
    } catch (error) {
      console.error("Registration failed:", error);
      setRegisterError(error.message || "Registration failed. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div
      ref={pageRef}
      className="min-h-screen bg-stone-50 lg:flex lg:items-stretch"
    >
      {/* ====== LEFT: DARK GOLD HERO PANEL (desktop only) ====== */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-[#0c0904]">
        {/* Gold glow */}
        <div
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              "radial-gradient(circle at 20% 30%, rgba(217, 168, 79, 0.2), transparent 50%), radial-gradient(circle at 80% 70%, rgba(180, 130, 50, 0.12), transparent 55%)",
          }}
        />
        {/* Grid */}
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

        <div className="relative z-10 flex flex-col justify-between p-12 xl:p-16 w-full">
          {/* Top: back link */}
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.25em] text-amber-300/70 hover:text-amber-200 transition-colors w-fit"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>

          {/* Middle: hero content */}
          <div className="max-w-md">
            <p
              data-hero-eyebrow
              className="text-[11px] uppercase tracking-[0.3em] text-amber-400 mb-4 flex items-center gap-2"
            >
              <Crown className="h-3.5 w-3.5" />
              Join the Imperial
            </p>

            <h1
              data-hero-title
              className="text-5xl xl:text-6xl font-semibold uppercase leading-[0.95] tracking-tight text-white mb-6"
            >
              {"Create".split(" ").map((word, i) => (
                <span
                  key={i}
                  className="inline-block overflow-hidden align-bottom pb-2 -mb-2 mr-3"
                >
                  <span className="inline-block will-change-transform">{word}</span>
                </span>
              ))}
              <br />
              {"Your Account".split(" ").map((word, i) => (
                <span
                  key={i}
                  className="inline-block overflow-hidden align-bottom pb-2 -mb-2 mr-3"
                >
                  <span className="inline-block will-change-transform">{word}</span>
                </span>
              ))}
              <span className="text-amber-400">.</span>
            </h1>

            <p
              data-hero-desc
              className="text-base text-amber-100/60 leading-relaxed mb-10 max-w-sm"
            >
              Become a member today and unlock exclusive offers, faster checkout,
              and a personalized shopping experience crafted for you.
            </p>

            {/* Feature list */}
            <div className="space-y-4">
              {[
                {
                  icon: Gift,
                  title: "Exclusive Offers",
                  desc: "Member-only deals and early access to sales",
                },
                {
                  icon: Package,
                  title: "Order Tracking",
                  desc: "Monitor your shipments in real time",
                },
                {
                  icon: Truck,
                  title: "Fast Delivery",
                  desc: "5–7 day delivery across Bangladesh",
                },
              ].map((f, i) => {
                const Icon = f.icon;
                return (
                  <div
                    key={i}
                    data-hero-feature
                    className="flex items-center gap-4"
                  >
                    <div className="flex h-10 w-10 items-center justify-center bg-amber-500/10 border border-amber-500/30 text-amber-400 flex-shrink-0">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-amber-100 mb-0.5">
                        {f.title}
                      </h4>
                      <p className="text-xs text-amber-100/50">{f.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom: brand */}
          <div className="flex items-center gap-3">
            <Sparkles className="h-4 w-4 text-amber-400" />
            <p className="text-[10px] uppercase tracking-[0.3em] text-amber-100/40">
              MR Imperial — Shop with Confidence
            </p>
          </div>
        </div>
      </div>

      {/* ====== RIGHT: FORM PANEL ====== */}
      <div className="flex-1 flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="w-full max-w-md">
          {/* Mobile header */}
          <div className="lg:hidden mb-8 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.25em] text-amber-700 hover:text-amber-900 transition-colors mb-6"
            >
              <ArrowLeft className="h-3 w-3" />
              Back to Home
            </Link>
            <Link href="/" className="inline-block">
              <h1 className="text-2xl font-bold uppercase tracking-[0.18em] text-stone-900">
                mrimperial<span className="text-amber-500">.</span>
              </h1>
            </Link>
          </div>

          {/* Desktop header */}
          <div className="hidden lg:block mb-6">
            <p className="text-[11px] uppercase tracking-[0.25em] text-amber-700 mb-2">
              Create Account
            </p>
            <h2 className="text-3xl font-semibold text-stone-900 tracking-tight">
              Join us today<span className="text-amber-500">.</span>
            </h2>
          </div>

          {/* Mobile subtitle */}
          <p className="lg:hidden text-center text-sm text-stone-500 mb-8">
            Create your account to start shopping
          </p>

          {/* Form Card */}
          <div
            data-form-card
            className="bg-white border border-stone-200 p-6 md:p-8"
          >
            {/* Register error */}
            {registerError && (
              <div className="mb-5 bg-rose-50 border border-rose-200 px-4 py-3 flex items-start gap-3">
                <AlertCircle className="h-4 w-4 text-rose-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm text-rose-700">{registerError}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setRegisterError("")}
                  className="text-rose-400 hover:text-rose-700 text-xs"
                >
                  ✕
                </button>
              </div>
            )}

            {/* Success state */}
            {showSuccess && (
              <div className="mb-5 bg-emerald-50 border border-emerald-200 px-4 py-3 flex items-center gap-3">
                <Check className="h-4 w-4 text-emerald-700 flex-shrink-0" />
                <p className="text-sm text-emerald-700 font-medium">
                  Account created! Redirecting...
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {/* Full Name */}
              <div data-form-field>
                <label
                  htmlFor="name"
                  className="block text-[10px] uppercase tracking-[0.2em] text-stone-500 mb-2"
                >
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400 pointer-events-none" />
                  <input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={handleInputChange}
                    className={`w-full pl-11 pr-4 py-3.5 bg-stone-50 border rounded-none focus:outline-none focus:bg-white text-sm transition-all placeholder-stone-400 ${
                      errors.name
                        ? "border-rose-400 focus:border-rose-500"
                        : "border-stone-200 focus:border-amber-500"
                    }`}
                  />
                </div>
                {errors.name && (
                  <p className="mt-2 text-xs text-rose-600 flex items-center gap-1.5">
                    <AlertCircle className="h-3 w-3" />
                    {errors.name}
                  </p>
                )}
              </div>

              {/* Email */}
              <div data-form-field>
                <label
                  htmlFor="email"
                  className="block text-[10px] uppercase tracking-[0.2em] text-stone-500 mb-2"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400 pointer-events-none" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleInputChange}
                    className={`w-full pl-11 pr-4 py-3.5 bg-stone-50 border rounded-none focus:outline-none focus:bg-white text-sm transition-all placeholder-stone-400 ${
                      errors.email
                        ? "border-rose-400 focus:border-rose-500"
                        : "border-stone-200 focus:border-amber-500"
                    }`}
                  />
                </div>
                {errors.email && (
                  <p className="mt-2 text-xs text-rose-600 flex items-center gap-1.5">
                    <AlertCircle className="h-3 w-3" />
                    {errors.email}
                  </p>
                )}
              </div>

              {/* Password */}
              <div data-form-field>
                <label
                  htmlFor="password"
                  className="block text-[10px] uppercase tracking-[0.2em] text-stone-500 mb-2"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400 pointer-events-none" />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleInputChange}
                    className={`w-full pl-11 pr-12 py-3.5 bg-stone-50 border rounded-none focus:outline-none focus:bg-white text-sm transition-all placeholder-stone-400 ${
                      errors.password
                        ? "border-rose-400 focus:border-rose-500"
                        : "border-stone-200 focus:border-amber-500"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 transition-colors p-1"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-2 text-xs text-rose-600 flex items-center gap-1.5">
                    <AlertCircle className="h-3 w-3" />
                    {errors.password}
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              <div data-form-field>
                <label
                  htmlFor="confirmPassword"
                  className="block text-[10px] uppercase tracking-[0.2em] text-stone-500 mb-2"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400 pointer-events-none" />
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    placeholder="••••••••"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    className={`w-full pl-11 pr-12 py-3.5 bg-stone-50 border rounded-none focus:outline-none focus:bg-white text-sm transition-all placeholder-stone-400 ${
                      errors.confirmPassword
                        ? "border-rose-400 focus:border-rose-500"
                        : "border-stone-200 focus:border-amber-500"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 transition-colors p-1"
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="mt-2 text-xs text-rose-600 flex items-center gap-1.5">
                    <AlertCircle className="h-3 w-3" />
                    {errors.confirmPassword}
                  </p>
                )}
              </div>

              {/* Terms checkbox */}
              <div data-form-field>
                <div className="flex items-start gap-2.5">
                  <input
                    id="agreeToTerms"
                    name="agreeToTerms"
                    type="checkbox"
                    className="h-4 w-4 mt-0.5 accent-amber-500 border-stone-300 rounded-none cursor-pointer flex-shrink-0"
                    checked={formData.agreeToTerms}
                    onChange={handleInputChange}
                  />
                  <label
                    htmlFor="agreeToTerms"
                    className="block text-xs text-stone-600 cursor-pointer leading-relaxed"
                  >
                    I agree to the{" "}
                    <Link
                      href="/terms"
                      className="font-semibold text-amber-700 hover:text-amber-900 transition-colors"
                    >
                      Terms and Conditions
                    </Link>{" "}
                    and{" "}
                    <Link
                      href="/privacy"
                      className="font-semibold text-amber-700 hover:text-amber-900 transition-colors"
                    >
                      Privacy Policy
                    </Link>
                  </label>
                </div>
                {errors.agreeToTerms && (
                  <p className="mt-2 text-xs text-rose-600 flex items-center gap-1.5">
                    <AlertCircle className="h-3 w-3" />
                    {errors.agreeToTerms}
                  </p>
                )}
              </div>

              {/* Submit */}
              <div data-form-submit>
                <button
                  type="submit"
                  disabled={isLoading || showSuccess}
                  className="group w-full inline-flex items-center justify-center gap-2 px-6 py-4 bg-stone-900 text-white text-xs font-semibold uppercase tracking-[0.2em] hover:bg-amber-500 hover:text-stone-900 disabled:bg-stone-200 disabled:text-stone-400 disabled:cursor-not-allowed transition-colors"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Creating account...
                    </>
                  ) : showSuccess ? (
                    <>
                      <Check className="h-4 w-4" />
                      Success
                    </>
                  ) : (
                    <>
                      Create Account
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Trust signals */}
            <div
              data-form-footer
              className="mt-6 pt-6 border-t border-stone-200 flex items-center justify-center gap-4 text-[10px] uppercase tracking-widest text-stone-400"
            >
              <span className="flex items-center gap-1.5">
                <Shield className="h-3 w-3 text-amber-700" />
                Secure
              </span>
              <span className="text-stone-300">·</span>
              <span className="flex items-center gap-1.5">
                <Lock className="h-3 w-3 text-amber-700" />
                Encrypted
              </span>
              <span className="text-stone-300">·</span>
              <span className="flex items-center gap-1.5">
                <Check className="h-3 w-3 text-amber-700" />
                Trusted
              </span>
            </div>
          </div>

          {/* Sign in link */}
          <p
            data-form-footer
            className="mt-6 text-center text-sm text-stone-600"
          >
            Already have an account?{" "}
            <Link
              href="/sign-in"
              className="font-semibold text-amber-700 hover:text-amber-900 transition-colors inline-flex items-center gap-1 group"
            >
              Sign in
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </p>

          {/* Mobile brand footer */}
          <p className="lg:hidden mt-10 text-center text-[10px] uppercase tracking-[0.3em] text-stone-400">
            MR Imperial — Shop with Confidence
          </p>
        </div>
      </div>
    </div>
  );
}