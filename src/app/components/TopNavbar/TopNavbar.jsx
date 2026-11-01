"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  FaSearch,
  FaUser,
  FaShoppingCart,
  FaBars,
  FaTimes,
  FaChevronDown,
  FaHome,
  FaBox,
  FaInfoCircle,
  FaSignOutAlt,
  FaUserCircle,
  FaThLarge,
  FaArrowLeft,
  FaPhoneAlt,
} from "react-icons/fa";
import { useCart } from "../../context/CartContext";
import SearchBar from "../SearchBar/SearchBar";

const TopNavbar = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isMobileSearchFocused, setIsMobileSearchFocused] = useState(false);
  const [categories, setCategories] = useState([]);
  const [allProducts, setAllProducts] = useState([]);

  const categoryDropdownRef = useRef(null);
  const profileDropdownRef = useRef(null);
  const hasFetchedProductsRef = useRef(false);
  const lastYRef = useRef(0);
  const { cartCount, openCart: handleOpenCart } = useCart();

  const dark = isScrolled; // alias for readability

  // Close overlays on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsMobileSearchFocused(false);
  }, [pathname]);

  // Fetch products for categories
  useEffect(() => {
    const fetchProducts = async () => {
      if (hasFetchedProductsRef.current) return;
      hasFetchedProductsRef.current = true;
      try {
        const response = await fetch("/api/products");
        if (response.ok) {
          const data = await response.json();
          setAllProducts(data.data || []);
          const uniqueCategories = [
            ...new Set(data.data.map((product) => product.category)),
          ];
          setCategories(uniqueCategories);
        }
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };
    fetchProducts();
  }, []);

  // Scroll: shadow + hide-on-scroll-down / show-on-scroll-up
  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 10);
      if (y > lastYRef.current && y > 160 && !isMobileMenuOpen) {
        setIsHidden(true);
      } else {
        setIsHidden(false);
      }
      lastYRef.current = y;
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isMobileMenuOpen]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        categoryDropdownRef.current &&
        !categoryDropdownRef.current.contains(event.target)
      ) {
        setIsCategoryDropdownOpen(false);
      }
      if (
        profileDropdownRef.current &&
        !profileDropdownRef.current.contains(event.target)
      ) {
        setIsProfileDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);

  const handleCategoryClick = (category) => {
    router.push(`/products?category=${encodeURIComponent(category)}`);
    setIsCategoryDropdownOpen(false);
    setIsMobileMenuOpen(false);
  };

  const handleSignOut = async () => {
    await signOut({ redirect: false });
    router.push("/");
  };

  const navLinks = [
    { href: "/", label: "Home", icon: <FaHome className="h-5 w-5" /> },
    { href: "/all-products", label: "All Products", icon: <FaBox className="h-5 w-5" /> },
    { href: "/about-us", label: "About", icon: <FaInfoCircle className="h-5 w-5" /> },
  ];

  const popularCategories = ["Makeup", "Skincare", "Hair Care", "Fragrance"];
  const sortedCategories = [
    ...popularCategories.filter((cat) => categories.includes(cat)),
    ...categories.filter((cat) => !popularCategories.includes(cat)),
  ];

  // === Theme tokens (transparent at top → dark gold when scrolled) ===
  const headerWrapperClasses = `fixed inset-x-0 top-0 z-40 transition-transform duration-300 ${isHidden ? "-translate-y-full" : "translate-y-0"
    }`;

  const announcementClasses = dark
    ? "bg-[#0c0904] text-amber-100/90"
    : "bg-transparent text-white/80";

  const headerClasses = dark
    ? "border-b border-amber-900/30 bg-[#15110a]/95 backdrop-blur-md shadow-lg shadow-black/40 transition-all duration-500"
    : "bg-transparent transition-all duration-500";

  // Logo
  const logoTextClasses =
    "text-xl font-bold uppercase tracking-[0.18em] text-white md:text-2xl";
  const logoDotClasses = "text-amber-400";

  // Nav links (active underline uses gold in both states)
  const linkBase =
    "relative px-3 py-2 text-[13px] font-semibold uppercase tracking-widest transition-colors duration-200 after:absolute after:left-3 after:right-3 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:bg-amber-400 after:transition-transform after:duration-300";

  const linkInactive = "text-white/85 hover:text-white hover:after:scale-x-100";
  const linkActive = "text-amber-300 after:scale-x-100";

  // Round action buttons (search, profile, cart, menu)
  const iconBtnClasses = dark
    ? "flex h-10 w-10 items-center justify-center rounded-full text-white transition-colors duration-300 hover:bg-amber-400/15 hover:text-amber-300"
    : "flex h-10 w-10 items-center justify-center rounded-full text-white transition-colors duration-300 hover:bg-white/15 hover:text-white";

  // Cart badge
  const cartBadgeClasses = dark
    ? "absolute -right-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-bold leading-none text-stone-900 ring-2 ring-[#15110a]"
    : "absolute -right-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-bold leading-none text-stone-900 ring-2 ring-white";

  // Avatar when logged in
  const avatarClasses = dark
    ? "flex h-7 w-7 items-center justify-center rounded-full bg-amber-400 text-sm font-semibold text-stone-900"
    : "flex h-7 w-7 items-center justify-center rounded-full bg-white text-sm font-semibold text-stone-900";

  // Dropdown panel — always dark gold for consistency
  const dropdownPanelClasses =
    "absolute top-full z-50 mt-3 overflow-hidden rounded-xl border border-amber-900/30 bg-[#1a1408] shadow-xl shadow-black/50 duration-150 animate-in fade-in zoom-in-95";

  return (
    <>
      {/* ===== FIXED HEADER WRAPPER (announcement + nav) ===== */}
      <div className={headerWrapperClasses}>
        {/* --- Announcement Bar --- */}
        <div className={`hidden md:block ${announcementClasses}`}>
          <div className="mx-auto flex h-9 w-full max-w-7xl items-center justify-between px-4 text-xs sm:px-6 lg:px-8">
            <p className="tracking-wide">
              Free delivery on orders over{" "}
              <span className="font-medium text-amber-300">৳2,000</span>
            </p>
            <div className="flex items-center gap-2">
              <FaPhoneAlt className="h-3 w-3" />
              <span>Hotline:</span>
              <a
                href="tel:+8801XXXXXXXXX"
                className="text-white transition-colors hover:text-amber-300"
              >
                +880 1XXX-XXXXXX
              </a>
            </div>
          </div>
        </div>

        {/* --- Main Header --- */}
        <header className={headerClasses}>
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex h-16 items-center justify-between lg:h-[72px]">
              {/* Logo */}
              <div className="flex-shrink-0">
                <Link href="/" className="flex items-baseline">
                  <span className={logoTextClasses}>
                    mrimperial<span className={logoDotClasses}>.</span>
                  </span>
                </Link>
              </div>

              {/* Desktop Nav */}
              <nav className="hidden items-center md:flex">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`${linkBase} ${pathname === link.href ? linkActive : linkInactive
                      }`}
                  >
                    {link.label}
                  </Link>
                ))}

                {/* Categories Dropdown */}
                <div className="relative" ref={categoryDropdownRef}>
                  <button
                    onClick={() =>
                      setIsCategoryDropdownOpen(!isCategoryDropdownOpen)
                    }
                    className={`${linkBase} flex items-center ${pathname.startsWith("/product") ? linkActive : linkInactive
                      }`}
                  >
                    Categories
                    <FaChevronDown
                      className={`ml-1.5 h-3 w-3 transition-transform duration-200 ${isCategoryDropdownOpen ? "rotate-180" : ""
                        }`}
                    />
                  </button>

                  {isCategoryDropdownOpen && (
                    <div
                      className={`${dropdownPanelClasses} left-0 w-72 origin-top-left`}
                    >
                      <p className="px-4 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-widest text-amber-300/60">
                        Shop by Category
                      </p>
                      <div className="max-h-80 overflow-y-auto pb-2">
                        {sortedCategories.map((category) => (
                          <button
                            key={category}
                            onClick={() => handleCategoryClick(category)}
                            className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm text-amber-100/80 transition-colors duration-150 hover:bg-amber-400/10 hover:text-amber-300"
                          >
                            <span>{category}</span>
                            <span className="text-xs text-amber-200/40">
                              {allProducts.filter((p) => p.category === category).length} items
                            </span>
                          </button>
                        ))}
                      </div>
                      <div className="border-t border-amber-900/30">
                        <Link
                          href="/all-products"
                          onClick={() => setIsCategoryDropdownOpen(false)}
                          className="flex w-full items-center justify-between px-4 py-3 text-sm font-semibold text-amber-300 transition-colors hover:bg-amber-400/10 hover:text-amber-200"
                        >
                          Browse All Products
                          <span aria-hidden>→</span>
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              </nav>

              {/* Right Actions */}
              <div className="flex items-center gap-1.5 md:gap-2">
                {/* Desktop Search */}
                <div className="hidden w-56 lg:block xl:w-72">
                  <SearchBar />
                </div>

                {/* Profile */}
                <div className="relative" ref={profileDropdownRef}>
                  <button
                    onClick={() =>
                      setIsProfileDropdownOpen(!isProfileDropdownOpen)
                    }
                    className={iconBtnClasses}
                    aria-label="Account"
                  >
                    {status === "loading" ? (
                      <div className="h-6 w-6 animate-pulse rounded-full bg-white/20" />
                    ) : session ? (
                      <div className={avatarClasses}>
                        {session.user.name
                          ? session.user.name.charAt(0).toUpperCase()
                          : "U"}
                      </div>
                    ) : (
                      <FaUser className="h-5 w-5" />
                    )}
                  </button>

                  {isProfileDropdownOpen && (
                    <div className={`${dropdownPanelClasses} right-0 w-60 origin-top-right`}>
                      {status === "loading" ? (
                        <div className="px-4 py-4">
                          <div className="mx-auto mb-2 h-4 w-24 animate-pulse rounded bg-white/15" />
                          <div className="mx-auto h-3 w-32 animate-pulse rounded bg-white/10" />
                        </div>
                      ) : session ? (
                        <>
                          <div className="border-b border-amber-900/30 bg-[#0c0904] px-4 py-3">
                            <p className="truncate text-sm font-semibold text-amber-100">
                              {session.user.name}
                            </p>
                            <p className="truncate text-xs text-amber-200/50">
                              {session.user.email}
                            </p>
                          </div>
                          <div className="py-1.5">
                            <Link
                              href="/account"
                              onClick={() => setIsProfileDropdownOpen(false)}
                              className="flex items-center gap-3 px-4 py-2.5 text-sm text-amber-100/80 transition-colors hover:bg-amber-400/10 hover:text-amber-200"
                            >
                              <FaUserCircle className="h-4 w-4 text-amber-300/50" /> My Profile
                            </Link>
                            <Link
                              href="/manage-my-order"
                              onClick={() => setIsProfileDropdownOpen(false)}
                              className="flex items-center gap-3 px-4 py-2.5 text-sm text-amber-100/80 transition-colors hover:bg-amber-400/10 hover:text-amber-200"
                            >
                              <FaBox className="h-4 w-4 text-amber-300/50" /> My Orders
                            </Link>
                            {session.user.role === "admin" && (
                              <Link
                                href="/dashboard"
                                onClick={() => setIsProfileDropdownOpen(false)}
                                className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-amber-300 transition-colors hover:bg-amber-400/10"
                              >
                                <FaThLarge className="h-4 w-4" /> Admin Dashboard
                              </Link>
                            )}
                          </div>
                          <div className="border-t border-amber-900/30 py-1.5">
                            <button
                              onClick={() => {
                                setIsProfileDropdownOpen(false);
                                handleSignOut();
                              }}
                              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-rose-400 transition-colors hover:bg-rose-500/10"
                            >
                              <FaSignOutAlt className="h-4 w-4" /> Sign Out
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="p-3">
                          <Link
                            href="/sign-in"
                            onClick={() => setIsProfileDropdownOpen(false)}
                            className="mb-2 block w-full rounded-lg bg-amber-400 px-4 py-2.5 text-center text-sm font-semibold text-stone-900 transition-colors hover:bg-amber-300"
                          >
                            Sign In
                          </Link>
                          <Link
                            href="/sign-up"
                            onClick={() => setIsProfileDropdownOpen(false)}
                            className="block w-full rounded-lg border border-amber-700/40 px-4 py-2.5 text-center text-sm font-semibold text-amber-100 transition-colors hover:border-amber-400 hover:text-amber-300"
                          >
                            Create Account
                          </Link>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Cart */}
                {/* Cart */}
                <button
                  onClick={handleOpenCart}
                  className={`relative ${iconBtnClasses}`}
                  aria-label="Open cart"
                >
                  <FaShoppingCart className="h-5 w-5" />
                  {cartCount > 0 && (
                    <span className={cartBadgeClasses}>
                      {cartCount > 99 ? "99+" : cartCount}
                    </span>
                  )}
                </button>

                {/* Mobile Search Trigger */}
                <button
                  onClick={() => setIsMobileSearchFocused(true)}
                  className={`${iconBtnClasses} md:hidden`}
                  aria-label="Search"
                >
                  <FaSearch className="h-5 w-5" />
                </button>

                {/* Mobile Menu Trigger */}
                <button
                  onClick={toggleMobileMenu}
                  className={`${iconBtnClasses} md:hidden`}
                  aria-label="Menu"
                >
                  {isMobileMenuOpen ? (
                    <FaTimes className="h-5 w-5" />
                  ) : (
                    <FaBars className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </header>
      </div>

      {/* ===== MOBILE SIDEBAR MENU ===== */}
      <div
        className={`fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-sm transition-opacity duration-300 md:hidden ${isMobileMenuOpen ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        onClick={toggleMobileMenu}
      />

      <div
        className={`fixed right-0 top-0 z-50 flex h-full w-4/5 max-w-sm transform flex-col bg-white shadow-2xl transition-transform duration-300 ease-in-out md:hidden ${isMobileMenuOpen ? "translate-x-0" : "translate-x-full"
          }`}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between border-b border-stone-100 px-6 py-4">
          <span className="text-base font-bold uppercase tracking-[0.18em] text-stone-900">
            mrimperial<span className="text-amber-500">.</span>
          </span>
          <button
            onClick={toggleMobileMenu}
            className="flex h-9 w-9 items-center justify-center rounded-full text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-900"
          >
            <FaTimes className="h-5 w-5" />
          </button>
        </div>

        {/* Sidebar Content */}
        <div className="flex-1 space-y-6 overflow-y-auto p-4">
          {/* User Section */}
          {session ? (
            <div className="flex items-center gap-3 rounded-xl border border-stone-200 bg-stone-50 p-3">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-amber-500 font-bold text-white">
                {session.user.name?.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-stone-900">
                  {session.user.name}
                </p>
                <p className="truncate text-xs text-stone-500">{session.user.email}</p>
              </div>
            </div>
          ) : (
            <Link
              href="/sign-in"
              onClick={toggleMobileMenu}
              className="block w-full rounded-lg bg-amber-500 py-3 text-center font-semibold text-white shadow-sm transition-colors hover:bg-amber-600"
            >
              Sign In / Register
            </Link>
          )}

          {/* Navigation Links */}
          <div className="space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={toggleMobileMenu}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-[15px] font-medium transition-colors ${pathname === link.href
                    ? "bg-amber-50 text-amber-700"
                    : "text-stone-700 hover:bg-stone-100"
                  }`}
              >
                <span className="text-stone-400">{link.icon}</span>
                <span>{link.label}</span>
              </Link>
            ))}
          </div>

          {/* Categories */}
          <div>
            <h3 className="mb-3 px-2 text-[11px] font-semibold uppercase tracking-widest text-stone-400">
              Categories
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {sortedCategories.slice(0, 6).map((category) => (
                <button
                  key={category}
                  onClick={() => handleCategoryClick(category)}
                  className="truncate rounded-lg border border-stone-200 px-3 py-2.5 text-left text-sm text-stone-700 transition-colors hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700"
                >
                  {category}
                </button>
              ))}
            </div>
            {categories.length > 6 && (
              <Link
                href="/categories"
                onClick={toggleMobileMenu}
                className="mt-3 block text-center text-sm font-semibold text-amber-600 hover:underline"
              >
                View All Categories
              </Link>
            )}
          </div>

          {/* Account Links */}
          {session && (
            <div className="space-y-1 border-t border-stone-100 pt-4">
              <Link
                href="/account"
                onClick={toggleMobileMenu}
                className="flex items-center gap-3 rounded-lg px-4 py-3 text-[15px] text-stone-700 transition-colors hover:bg-stone-100"
              >
                <FaUserCircle className="h-5 w-5 text-stone-400" /> My Profile
              </Link>
              <Link
                href="/manage-my-order"
                onClick={toggleMobileMenu}
                className="flex items-center gap-3 rounded-lg px-4 py-3 text-[15px] text-stone-700 transition-colors hover:bg-stone-100"
              >
                <FaBox className="h-5 w-5 text-stone-400" /> My Orders
              </Link>
              {session.user.role === "admin" && (
                <Link
                  href="/dashboard"
                  onClick={toggleMobileMenu}
                  className="flex items-center gap-3 rounded-lg bg-amber-50 px-4 py-3 text-[15px] font-medium text-amber-700 transition-colors hover:bg-amber-100"
                >
                  <FaThLarge className="h-5 w-5" /> Admin Dashboard
                </Link>
              )}
              <button
                onClick={() => {
                  toggleMobileMenu();
                  handleSignOut();
                }}
                className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-[15px] text-rose-600 transition-colors hover:bg-rose-50"
              >
                <FaSignOutAlt className="h-5 w-5" /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ===== MOBILE SEARCH OVERLAY ===== */}
      {isMobileSearchFocused && (
        <div className="fixed inset-0 z-[60] flex flex-col bg-white duration-200 md:hidden animate-in fade-in slide-in-from-top-4">
          <div className="sticky top-0 z-10 flex items-center border-b border-stone-100 bg-white p-4 shadow-sm">
            <button
              onClick={() => setIsMobileSearchFocused(false)}
              className="mr-3 flex items-center text-stone-500 transition-colors hover:text-stone-900"
            >
              <FaArrowLeft className="h-5 w-5" />
              <span className="ml-1.5 text-sm font-medium">Back</span>
            </button>
            <div className="flex-1">
              <SearchBar
                placeholder="Search products..."
                onLinkClick={() => setIsMobileSearchFocused(false)}
              />
            </div>
          </div>
          <div className="flex-1 bg-stone-50" />
        </div>
      )}
    </>
  );
};

export default TopNavbar;