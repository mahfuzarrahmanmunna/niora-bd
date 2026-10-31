"use client";
import React, { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  Zap,
  ShoppingBag,
  ClipboardList,
  Users,
  BarChart3,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  ExternalLink,
  Loader2,
  Crown,
  Sparkles,
  ChevronRight,
} from "lucide-react";
import gsap from "gsap";

// ============ HELPERS ============
const cn = (...classes) => classes.filter(Boolean).join(" ");

// ============ NAVIGATION ============
const NAV_ITEMS = [
  { name: "Dashboard",      href: "/dashboard",                 icon: LayoutDashboard },
  { name: "Products",        href: "/dashboard/manage-products", icon: Package },
  { name: "Add Product",     href: "/dashboard/add-product",    icon: PlusCircle },
  { name: "Manage Categories",     href: "/dashboard/manage-categories",    icon: PlusCircle },
  { name: "Automations",     href: "/dashboard/manage-automation", icon: Zap },
  { name: "Manage Orders",   href: "/dashboard/manage-order",   icon: ShoppingBag },
  { name: "My Orders",       href: "/manage-my-order",          icon: ClipboardList },
  { name: "Users",           href: "/dashboard/users",          icon: Users },
  { name: "Analytics",       href: "/dashboard/analytics",      icon: BarChart3 },
];

// ============ NAV LINK ============
const NavLink = ({ item, pathname, onClick }) => {
  const Icon = item.icon;
  const isActive =
    pathname === item.href ||
    (item.href !== "/dashboard" && pathname.startsWith(item.href));

  return (
    <Link
      href={item.href}
      onClick={onClick}
      className={cn(
        "group flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-all duration-200 relative",
        isActive
          ? "bg-amber-500/15 text-amber-300"
          : "text-amber-100/60 hover:bg-amber-500/5 hover:text-amber-200"
      )}
    >
      {isActive && (
        <span className="absolute left-0 top-0 bottom-0 w-0.5 bg-amber-400" />
      )}
      <Icon
        className={cn(
          "h-4 w-4 flex-shrink-0 transition-colors",
          isActive
            ? "text-amber-400"
            : "text-amber-100/50 group-hover:text-amber-300"
        )}
      />
      <span className="flex-1">{item.name}</span>
      {isActive && <ChevronRight className="h-3 w-3 text-amber-400/60" />}
    </Link>
  );
};

// ============ MAIN LAYOUT ============
const DashboardLayoutClient = ({ children }) => {
  const { data: session, status } = useSession();
  const isAdmin = session?.user?.role?.trim().toLowerCase() === "admin";
  const router = useRouter();
  const pathname = usePathname();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  const sidebarRef = useRef(null);
  const topbarRef = useRef(null);

  // ---------- Check device ----------
  useEffect(() => {
    const checkDevice = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (!mobile) setSidebarOpen(false);
    };
    checkDevice();
    window.addEventListener("resize", checkDevice);
    return () => window.removeEventListener("resize", checkDevice);
  }, []);

  // ---------- Body scroll lock when mobile sidebar open ----------
  useEffect(() => {
    if (sidebarOpen && isMobile) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [sidebarOpen, isMobile]);

  // ---------- Close mobile sidebar on route change ----------
  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  // ---------- Restrict dashboard access to admins ----------
  // ✅ FIXED: Don't redirect to /sign-up — that was the bug.
  //   - unauthenticated → send to /sign-in
  //   - authenticated but not admin → send to /
  //   - loading → wait
  useEffect(() => {
    if (status === "loading") return;

    if (status === "unauthenticated") {
      setRedirecting(true);
      router.replace("/sign-in");
      return;
    }

    if (status === "authenticated" && !isAdmin) {
      setRedirecting(true);
      router.replace("/");
      return;
    }

    setRedirecting(false);
  }, [isAdmin, router, status]);

  // ---------- Entrance animation for desktop sidebar ----------
  useEffect(() => {
    if (!sidebarRef.current || isMobile) return;
    if (status !== "authenticated" || !isAdmin) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-sidebar-item]", {
        x: -20,
        opacity: 0,
        duration: 0.5,
        stagger: 0.04,
        ease: "power3.out",
        delay: 0.1,
      });
    }, sidebarRef);
    return () => ctx.revert();
  }, [isAdmin, isMobile, status]);

  // ---------- Loading / redirecting state ----------
  if (status === "loading" || redirecting) {
    return (
      <div className="min-h-screen bg-[#0c0904] flex items-center justify-center">
        <div className="text-center">
          <div className="relative w-16 h-16 mx-auto">
            <div className="absolute inset-0 border-2 border-amber-500/20 rounded-full" />
            <div className="absolute inset-0 border-2 border-transparent border-t-amber-500 rounded-full animate-spin" />
            <Crown className="absolute inset-0 m-auto h-5 w-5 text-amber-400" />
          </div>
          <p className="mt-6 text-[11px] uppercase tracking-[0.3em] text-amber-300/70">
            {status === "loading" ? "Loading Admin" : "Redirecting…"}
          </p>
        </div>
      </div>
    );
  }

  // Final gate: only render dashboard if user is an admin
  if (!isAdmin) {
    return null;
  }

  const handleSignOut = async () => {
    await signOut({ redirect: false });
    router.push("/");
  };

  const initials = session?.user?.name
    ? session.user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "A";

  return (
    <div className="flex h-screen bg-stone-50 overflow-hidden">
      {/* ====== MOBILE SIDEBAR OVERLAY ====== */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="absolute inset-0 bg-stone-950/70 backdrop-blur-sm transition-opacity" />
        </div>
      )}

      {/* ====== SIDEBAR ====== */}
      <aside
        ref={sidebarRef}
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-72 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 overflow-hidden",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex flex-col h-full bg-[#0c0904] border-r border-amber-900/30 relative overflow-hidden">
          {/* Background glow */}
          <div
            className="pointer-events-none absolute inset-0 z-0"
            style={{
              background:
                "radial-gradient(circle at 20% 10%, rgba(217, 168, 79, 0.12), transparent 50%), radial-gradient(circle at 80% 90%, rgba(180, 130, 50, 0.08), transparent 55%)",
            }}
          />
          {/* Grid overlay */}
          <div
            className="pointer-events-none absolute inset-0 z-0 opacity-[0.03]"
            style={{
              backgroundImage:
                "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />

          <div className="relative z-10 flex flex-col h-full">
            {/* ===== LOGO ===== */}
            <div className="flex items-center justify-between h-16 px-5 border-b border-amber-900/30 flex-shrink-0">
              <Link href="/dashboard" className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center bg-amber-500 text-stone-900 border border-amber-400">
                  <Crown className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.15em] text-white leading-tight">
                    mrimperial
                  </p>
                  <p className="text-[9px] uppercase tracking-[0.25em] text-amber-300/60 leading-tight">
                    Admin Panel
                  </p>
                </div>
              </Link>
              {/* Mobile close */}
              <button
                onClick={() => setSidebarOpen(false)}
                className="lg:hidden flex h-8 w-8 items-center justify-center text-amber-100/60 hover:text-amber-300 hover:bg-amber-500/10 transition-colors"
                aria-label="Close sidebar"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* ===== USER INFO ===== */}
            <div className="px-5 py-4 border-b border-amber-900/30 flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="relative flex-shrink-0">
                  {session?.user?.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={session.user.image}
                      alt={session.user.name || "Admin"}
                      className="w-10 h-10 rounded-full object-cover border-2 border-amber-500/40"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-amber-500 text-stone-900 flex items-center justify-center font-bold text-sm border-2 border-amber-400">
                      {initials}
                    </div>
                  )}
                  <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 bg-emerald-400 rounded-full border-2 border-[#0c0904]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-amber-100 truncate">
                    {session?.user?.name || "Admin"}
                  </p>
                  <p className="text-[10px] text-amber-100/50 truncate">
                    {session?.user?.email}
                  </p>
                  <span className="inline-flex items-center gap-1 mt-1 text-[9px] uppercase tracking-wider bg-amber-500/15 text-amber-400 px-1.5 py-0.5 font-semibold border border-amber-500/30">
                    <Sparkles className="h-2.5 w-2.5" />
                    Admin
                  </span>
                </div>
              </div>
            </div>

            {/* ===== NAVIGATION ===== */}
            <nav className="flex-1 px-3 py-4 overflow-y-auto sidebar-scroll">
              <p className="px-3 mb-2 text-[9px] uppercase tracking-[0.3em] text-amber-300/40 font-semibold">
                Menu
              </p>
              <div className="space-y-1">
                {NAV_ITEMS.map((item) => (
                  <div key={item.href} data-sidebar-item>
                    <NavLink
                      item={item}
                      pathname={pathname}
                      onClick={() => isMobile && setSidebarOpen(false)}
                    />
                  </div>
                ))}
              </div>
            </nav>

            {/* ===== BOTTOM ACTIONS ===== */}
            <div className="px-3 py-4 border-t border-amber-900/30 flex-shrink-0 space-y-1">
              {/* Dark mode toggle */}
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="group flex items-center gap-3 w-full px-3 py-2.5 text-sm font-medium text-amber-100/60 hover:bg-amber-500/5 hover:text-amber-200 transition-all duration-200"
              >
                {darkMode ? (
                  <Sun className="h-4 w-4 text-amber-100/50 group-hover:text-amber-300" />
                ) : (
                  <Moon className="h-4 w-4 text-amber-100/50 group-hover:text-amber-300" />
                )}
                <span>{darkMode ? "Light Mode" : "Dark Mode"}</span>
              </button>

              {/* Back to site */}
              <Link
                href="/"
                onClick={() => isMobile && setSidebarOpen(false)}
                className="group flex items-center gap-3 w-full px-3 py-2.5 text-sm font-medium text-amber-100/60 hover:bg-amber-500/5 hover:text-amber-200 transition-all duration-200"
              >
                <ExternalLink className="h-4 w-4 text-amber-100/50 group-hover:text-amber-300" />
                <span>Back to Site</span>
              </Link>

              {/* Sign out */}
              <button
                onClick={handleSignOut}
                className="group flex items-center gap-3 w-full px-3 py-2.5 text-sm font-medium text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-all duration-200"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* ====== MAIN CONTENT AREA ====== */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* ===== MOBILE TOP BAR ====== */}
        <header
          ref={topbarRef}
          className="lg:hidden flex items-center justify-between h-16 px-4 bg-[#0c0904] border-b border-amber-900/30 flex-shrink-0 relative overflow-hidden"
        >
          <div
            className="pointer-events-none absolute inset-0 z-0"
            style={{
              background:
                "radial-gradient(circle at 0% 50%, rgba(217, 168, 79, 0.12), transparent 60%)",
            }}
          />
          <div className="relative z-10 flex items-center justify-between w-full">
            <button
              onClick={() => setSidebarOpen(true)}
              className="flex h-10 w-10 items-center justify-center text-amber-100 hover:bg-amber-500/10 transition-colors"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link href="/dashboard" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center bg-amber-500 text-stone-900 border border-amber-400">
                <Crown className="h-3.5 w-3.5" />
              </div>
              <span className="text-sm font-bold uppercase tracking-[0.15em] text-white">
                mrimperial<span className="text-amber-400">.</span>
              </span>
            </Link>
            <div className="flex h-9 w-9 items-center justify-center bg-amber-500 text-stone-900 font-bold text-xs border border-amber-400">
              {initials}
            </div>
          </div>
        </header>

        {/* ===== PAGE CONTENT ====== */}
        <main className="flex-1 overflow-y-auto bg-stone-50">
          {children}
        </main>
      </div>

      {/* ====== SCROLLBAR STYLES ====== */}
      <style jsx global>{`
        .sidebar-scroll::-webkit-scrollbar {
          width: 4px;
        }
        .sidebar-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .sidebar-scroll::-webkit-scrollbar-thumb {
          background: rgba(217, 168, 79, 0.2);
          border-radius: 2px;
        }
        .sidebar-scroll::-webkit-scrollbar-thumb:hover {
          background: rgba(217, 168, 79, 0.4);
        }
      `}</style>
    </div>
  );
};

export default DashboardLayoutClient;