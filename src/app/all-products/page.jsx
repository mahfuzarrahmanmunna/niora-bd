"use client";
import { useState, useEffect, useMemo, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingCart,
  ChevronLeft,
  ChevronRight,
  Search,
  SlidersHorizontal,
  X,
  Star,
  ArrowRight,
  ChevronDown,
  Check,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "@studio-freight/lenis";
import { useCart } from "@/app/context/CartContext";
import { fbq } from "@/lib/fpixel";
import { buildProductSlug } from "@/lib/slug";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

// --- Sub-component: Product Card ---
const ProductCard = ({ product, onAddToCart, index }) => {
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const cardRef = useRef(null);

  const getDisplayImage = () => {
    if (product.images?.length) return product.images[0];
    if (product.imageUrls?.length) return product.imageUrls[0];
    if (product.imageUrl) return product.imageUrl;
    return `https://picsum.photos/seed/${product.id || index}/500/500.jpg`;
  };

  const imageSrc = getDisplayImage();

  const handleAddToCartClick = (event) => {
    event.preventDefault();
    event.stopPropagation();
    onAddToCart(product);
    fbq("track", "AddToCart", {
      content_name: product.name,
      content_ids: [product._id || product.id],
      content_type: "product",
      value: product.finalPrice || product.price,
      currency: "BDT",
    });
  };

  useEffect(() => {
    if (!cardRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from(cardRef.current, {
        y: 30,
        opacity: 0,
        duration: 0.6,
        delay: (index % 8) * 0.05,
        ease: "power3.out",
        scrollTrigger: {
          trigger: cardRef.current,
          start: "top 94%",
          toggleActions: "play none none none",
        },
      });
    });
    return () => ctx.revert();
  }, [index]);

  const rating = product.rating || 0;
  const discount = product.discount || 0;

  return (
    <Link href={`/product/${buildProductSlug(product)}`} className="group block h-full">
      <div
        ref={cardRef}
        className="relative bg-white overflow-hidden h-full flex flex-col border border-stone-200/70 transition-all duration-500 hover:border-amber-300 hover:shadow-[0_20px_40px_-15px_rgba(120,53,15,0.25)]"
      >
        <div className="relative w-full aspect-square bg-stone-50 overflow-hidden">
          {!isImageLoaded && (
            <div className="absolute inset-0 bg-gradient-to-br from-stone-100 to-stone-200 animate-pulse z-0" />
          )}
          <Image
            src={imageSrc}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
            className={`object-cover group-hover:scale-110 transition-transform duration-[800ms] ease-out relative z-10 ${
              isImageLoaded ? "opacity-100" : "opacity-0"
            }`}
            onLoad={() => setIsImageLoaded(true)}
            priority={index < 4}
          />

          {discount > 0 && (
            <div className="absolute top-2 left-2 z-20 bg-amber-500 text-stone-900 text-[9px] sm:text-[10px] font-bold px-2 py-0.5 sm:px-2.5 sm:py-1 uppercase tracking-wider shadow-md">
              -{discount}%
            </div>
          )}

          {/* Quick add — desktop hover */}
          <div className="absolute inset-x-0 bottom-0 z-20 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out hidden md:block">
            <button
              type="button"
              onClick={handleAddToCartClick}
              className="w-full bg-stone-900/95 backdrop-blur-sm text-white py-3 text-xs font-semibold uppercase tracking-[0.2em] hover:bg-amber-500 hover:text-stone-900 transition-colors duration-300 flex items-center justify-center gap-2"
            >
              <ShoppingCart className="h-4 w-4" />
              Add to Cart
            </button>
          </div>
        </div>

        <div className="p-3 sm:p-4 flex-1 flex flex-col">
          <p className="text-[9px] sm:text-[10px] text-amber-700 mb-1 uppercase tracking-[0.2em] sm:tracking-[0.25em] font-medium truncate">
            {product.brand || "Generic"}
          </p>
          <h3 className="text-xs sm:text-sm font-medium text-stone-800 mb-2 sm:mb-3 line-clamp-2 min-h-[2.25rem] sm:min-h-[2.5rem] leading-[1.1] sm:leading-5 group-hover:text-amber-900 transition-colors">
            {product.name}
          </h3>

          <div className="flex items-center gap-0.5 mb-2 sm:mb-3">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-2.5 h-2.5 sm:w-3 sm:h-3 ${
                  i < Math.floor(rating)
                    ? "fill-amber-400 text-amber-400"
                    : "text-stone-300"
                }`}
              />
            ))}
            <span className="ml-1 text-[10px] sm:text-[11px] text-stone-500">
              ({rating})
            </span>
          </div>

          <div className="mt-auto flex items-end justify-between gap-2">
            <div className="flex flex-col min-w-0">
              {discount > 0 ? (
                <>
                  <span className="text-sm sm:text-lg font-semibold text-stone-900 leading-none">
                    ৳{parseFloat(product.finalPrice).toFixed(2)}
                  </span>
                  <span className="text-[10px] sm:text-xs text-stone-400 line-through mt-0.5 sm:mt-1">
                    ৳{parseFloat(product.price).toFixed(2)}
                  </span>
                </>
              ) : (
                <span className="text-sm sm:text-lg font-semibold text-stone-900 leading-none">
                  ৳
                  {parseFloat(product.price || product.finalPrice).toFixed(2)}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleAddToCartClick}
              className="md:hidden flex-shrink-0 p-2 rounded-full bg-amber-50 text-amber-700 active:bg-amber-500 active:text-stone-900 transition-colors"
              aria-label="Add to cart"
            >
              <ShoppingCart className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
};

// --- Banner component ---
const PageBanner = () => {
  const bannerRef = useRef(null);

  useEffect(() => {
    if (!bannerRef.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from("[data-banner-eyebrow]", {
        y: 30,
        opacity: 0,
        duration: 0.8,
      })
        .from(
          "[data-banner-title] span",
          {
            yPercent: 120,
            opacity: 0,
            duration: 1,
            stagger: 0.08,
            ease: "power4.out",
          },
          "-=0.4"
        )
        .from(
          "[data-banner-desc]",
          { y: 20, opacity: 0, duration: 0.7 },
          "-=0.5"
        )
        .from(
          "[data-banner-stat]",
          {
            y: 20,
            opacity: 0,
            duration: 0.6,
            stagger: 0.1,
          },
          "-=0.4"
        );

      gsap.to("[data-banner-glow]", {
        yPercent: 30,
        ease: "none",
        scrollTrigger: {
          trigger: bannerRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, bannerRef);
    return () => ctx.revert();
  }, []);

  const title = "All Products";
  const stats = [
    { value: "500+", label: "Products" },
    { value: "50+", label: "Brands" },
    { value: "10k+", label: "Customers" },
  ];

  return (
    <section
      ref={bannerRef}
      className="relative overflow-hidden bg-[#0c0904] pt-28 pb-16 md:pt-40 md:pb-28"
    >
      <div
        data-banner-glow
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            "radial-gradient(circle at 20% 30%, rgba(217, 168, 79, 0.18), transparent 50%), radial-gradient(circle at 80% 70%, rgba(180, 130, 50, 0.15), transparent 55%)",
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
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1] opacity-[0.06] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav
          data-banner-eyebrow
          className="mb-4 md:mb-6 text-[10px] md:text-[11px] uppercase tracking-[0.25em] md:tracking-[0.3em] text-amber-300/70"
        >
          <Link href="/" className="hover:text-amber-200 transition-colors">
            Home
          </Link>
          <span className="mx-2 text-amber-300/40">/</span>
          <span className="text-amber-200">All Products</span>
        </nav>

        <h1
          data-banner-title
          className="mb-4 md:mb-6 text-4xl font-semibold uppercase leading-[0.95] tracking-tight text-white sm:text-5xl md:text-7xl lg:text-8xl"
        >
          {title.split(" ").map((word, i) => (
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
          data-banner-desc
          className="max-w-md md:max-w-xl text-sm md:text-lg leading-relaxed text-amber-100/60 mb-8 md:mb-10"
        >
          Discover our complete range of beauty and skincare products —
          curated for the season, crafted to last.
        </p>

        <div className="flex flex-wrap gap-6 md:gap-16">
          {stats.map((s) => (
            <div key={s.label} data-banner-stat>
              <div className="text-xl md:text-4xl font-semibold text-amber-400 tabular-nums">
                {s.value}
              </div>
              <div className="mt-0.5 md:mt-1 text-[9px] md:text-[11px] uppercase tracking-[0.2em] md:tracking-[0.25em] text-amber-200/50">
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-[5] h-12 md:h-20 bg-gradient-to-b from-transparent to-stone-50" />
    </section>
  );
};

// --- Mobile Filter Drawer ---
const MobileFilterDrawer = ({
  open,
  onClose,
  filters,
  onChange,
  onClear,
  uniqueCategories,
  resultCount,
}) => {
  const drawerRef = useRef(null);

  // Lock body scroll when open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-[70] bg-stone-950/60 backdrop-blur-sm transition-opacity duration-300 md:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        ref={drawerRef}
        className={`fixed right-0 top-0 z-[80] flex h-full w-[85%] max-w-sm transform flex-col bg-stone-50 shadow-2xl transition-transform duration-300 ease-out md:hidden ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200 bg-white px-5 py-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.25em] text-amber-700">
              Filter
            </p>
            <h3 className="text-base font-semibold text-stone-900">
              Refine Results
            </h3>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full text-stone-500 hover:bg-stone-100"
            aria-label="Close filters"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-6 space-y-7">
          {/* Result count */}
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-widest text-stone-500">
              Results
            </span>
            <span className="text-sm font-semibold text-stone-900 tabular-nums">
              {resultCount} products
            </span>
          </div>

          {/* Sort */}
          <div>
            <label className="mb-3 block text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-500">
              Sort By
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { value: "default", label: "Featured" },
                { value: "price-low", label: "Price: Low" },
                { value: "price-high", label: "Price: High" },
                { value: "rating", label: "Top Rated" },
                { value: "name", label: "A — Z" },
              ].map((opt) => {
                const active = filters.sortBy === opt.value;
                return (
                  <button
                    key={opt.value}
                    onClick={() => onChange("sortBy", opt.value)}
                    className={`flex items-center justify-between px-3 py-2.5 text-xs font-medium uppercase tracking-wider border transition-all ${
                      active
                        ? "border-stone-900 bg-stone-900 text-white"
                        : "border-stone-200 bg-white text-stone-700"
                    }`}
                  >
                    {opt.label}
                    {active && <Check className="w-3.5 h-3.5" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category chips */}
          <div>
            <label className="mb-3 block text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-500">
              Category
            </label>
            <div className="flex flex-wrap gap-2">
              {uniqueCategories.map((cat) => {
                const active = filters.filterCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => onChange("filterCategory", cat)}
                    className={`px-3 py-2 text-xs font-medium capitalize border transition-all ${
                      active
                        ? "border-amber-500 bg-amber-50 text-amber-800"
                        : "border-stone-200 bg-white text-stone-600"
                    }`}
                  >
                    {cat === "all" ? "All Categories" : cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Price range */}
          <div>
            <label className="mb-3 block text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-500">
              Price Range (৳)
            </label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                placeholder="Min"
                min="0"
                value={filters.filterPrice.min || ""}
                onChange={(e) =>
                  onChange("filterPrice", {
                    ...filters.filterPrice,
                    min: Number(e.target.value),
                  })
                }
                className="w-full px-3 py-2.5 bg-white border border-stone-200 rounded-none focus:outline-none focus:border-amber-500 text-sm"
              />
              <span className="text-stone-400">—</span>
              <input
                type="number"
                placeholder="Max"
                min="0"
                value={filters.filterPrice.max || ""}
                onChange={(e) =>
                  onChange("filterPrice", {
                    ...filters.filterPrice,
                    max: Number(e.target.value),
                  })
                }
                className="w-full px-3 py-2.5 bg-white border border-stone-200 rounded-none focus:outline-none focus:border-amber-500 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-stone-200 bg-white p-4 flex gap-3">
          {/* <button
            onClick={onClear}
            className="flex-1 py-3 text-xs font-semibold uppercase tracking-widest text-stone-600 border border-stone-300 hover:bg-stone-100 transition-colors"
          cramped>
            Clear
          </button> */}
          <button
            onClick={onClose}
            className="flex-[2] py-3 text-xs font-semibold uppercase tracking-widest bg-stone-900 text-white hover:bg-amber-500 hover:text-stone-900 transition-colors"
          >
            Show {resultCount} Results
          </button>
        </div>
      </div>
    </>
  );
};

// --- Main Page Component ---
const AllProductsPage = () => {
  const { addToCart } = useCart();
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  const [sortBy, setSortBy] = useState("default");
  const [filterPrice, setFilterPrice] = useState({ min: 0, max: 1000000 });
  const [filterCategory, setFilterCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  // Mobile UI state
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const filtersRef = useRef(null);

  // --- Lenis ---
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    let rafId;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    lenis.on("scroll", ScrollTrigger.update);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(
          `/api/products?page=${currentPage}&limit=20&fields=listing`
        );
        if (!response.ok) throw new Error("Failed to fetch products");
        const data = await response.json();

        setProducts(data.data || []);
        if (data.pagination) {
          setTotalPages(data.pagination.pages || 1);
          setTotalItems(data.pagination.total || 0);
        }
        setIsLoading(false);
      } catch (err) {
        setError(err.message);
        setIsLoading(false);
      }
    };
    fetchProducts();
  }, [currentPage]);

  const handleFilterChange = (setter, value) => {
    setter(value);
    setCurrentPage(1);
  };

  const handleDrawerFilterChange = (key, value) => {
    if (key === "sortBy") setSortBy(value);
    if (key === "filterCategory") setFilterCategory(value);
    if (key === "filterPrice") setFilterPrice(value);
    setCurrentPage(1);
  };

  const uniqueCategories = useMemo(() => {
    if (!products.length) return [];
    return ["all", ...new Set(products.map((p) => p.category))];
  }, [products]);

  const filteredAndSortedProducts = useMemo(() => {
    if (!Array.isArray(products)) return [];
    let result = [...products];

    if (searchTerm) {
      result = result.filter(
        (product) =>
          product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (product.brand &&
            product.brand.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }
    if (filterCategory !== "all") {
      result = result.filter((product) => product.category === filterCategory);
    }
    result = result.filter((product) => {
      const price = parseFloat(product.finalPrice || product.price);
      return price >= filterPrice.min && price <= filterPrice.max;
    });

    switch (sortBy) {
      case "price-low":
        result.sort(
          (a, b) =>
            parseFloat(a.finalPrice || a.price) -
            parseFloat(b.finalPrice || b.price)
        );
        break;
      case "price-high":
        result.sort(
          (a, b) =>
            parseFloat(b.finalPrice || b.price) -
            parseFloat(a.finalPrice || a.price)
        );
        break;
      case "rating":
        result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      (a, b) => a.name.localeCompare(b.name);
        break;
      default:
        break;
    }
    return result;
  }, [products, sortBy, filterPrice, filterCategory, searchTerm]);

  const handleAddToCart = (product) => addToCart(product, 1);

  const clearFilters = () => {
    setSearchTerm("");
    setFilterCategory("all");
    setFilterPrice({ min: 0, max: 1000000 });
    setSortBy("default");
    setCurrentPage(1);
  };

  const hasActiveFilters =
    searchTerm || filterCategory !== "all" || sortBy !== "default";

  const activeFilterCount = [
    searchTerm ? 1 : 0,
    filterCategory !== "all" ? 1 : 0,
    sortBy !== "default" ? 1 : 0,
    filterPrice.min > 0 || filterPrice.max < 1000000 ? 1 : 0,
  ].reduce((a, b) => a + b, 0);

  // --- Skeleton ---
  if (isLoading) {
    return (
      <div className="bg-stone-50 min-h-screen">
        <div className="h-[40vh] bg-[#0c0904]" />
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 -mt-16">
          <div className="bg-white p-4 mb-6 h-14 animate-pulse border border-stone-200" />
          <div className="grid grid-cols-2 gap-3 md:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="bg-white border border-stone-200 overflow-hidden"
              >
                <div className="w-full aspect-square bg-stone-200 animate-pulse" />
                <div className="p-3 space-y-2">
                  <div className="h-2.5 bg-stone-200 rounded w-1/2 animate-pulse" />
                  <div className="h-3.5 bg-stone-200 rounded w-3/4 animate-pulse" />
                  <div className="h-3.5 bg-stone-200 rounded w-1/3 animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-stone-50 min-h-screen flex items-center justify-center">
        <div className="text-center py-12 px-6">
          <p className="text-rose-700 font-medium mb-4">
            Error loading products: {error}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2.5 bg-amber-500 text-stone-900 font-medium hover:bg-amber-600 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-stone-50 min-h-screen">
      <PageBanner />

      {/* === COMPACT FILTER BAR (mobile + desktop) === */}
      <div
        ref={filtersRef}
        className="sticky top-14 lg:top-[72px] z-30 bg-white/95 backdrop-blur-md border-b border-stone-200"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Mobile row (single line) */}
          <div className="flex items-center gap-2 py-2.5 md:hidden">
            {/* Search toggle */}
            <button
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className={`flex h-9 w-9 flex-shrink-0 items-center justify-center border ${
                isSearchOpen || searchTerm
                  ? "border-stone-900 bg-stone-900 text-white"
                  : "border-stone-200 text-stone-600"
              }`}
              aria-label="Search"
            >
              <Search className="h-4 w-4" />
            </button>

            {/* Inline search (expandable) */}
            {isSearchOpen ? (
              <div className="relative flex-1">
                <input
                  type="text"
                  autoFocus
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) =>
                    handleFilterChange(setSearchTerm, e.target.value)
                  }
                  className="w-full pl-3 pr-9 py-2 bg-stone-50 border border-stone-200 rounded-none focus:outline-none focus:border-amber-500 text-sm"
                />
                {searchTerm && (
                  <button
                    onClick={() => handleFilterChange(setSearchTerm, "")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            ) : (
              <div className="flex-1 truncate text-xs text-stone-500">
                {searchTerm ? (
                  <span className="text-stone-900">"{searchTerm}"</span>
                ) : (
                  <span className="uppercase tracking-widest">
                    {filteredAndSortedProducts.length} products
                  </span>
                )}
              </div>
            )}

            {/* Filter button with badge */}
            <button
              onClick={() => setIsFilterDrawerOpen(true)}
              className={`relative flex h-9 items-center gap-1.5 px-3 flex-shrink-0 border text-xs font-semibold uppercase tracking-wider ${
                activeFilterCount > 0
                  ? "border-amber-500 bg-amber-50 text-amber-800"
                  : "border-stone-200 text-stone-600"
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filter
              {activeFilterCount > 0 && (
                <span className="ml-0.5 flex h-4 w-4 items-center justify-center bg-amber-500 text-[9px] text-stone-900">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>

          {/* Desktop row (single line, compact) */}
          <div className="hidden md:flex items-center gap-2 py-2">
            {/* Search */}
            <div className="relative flex-1 max-w-xs">
              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) =>
                  handleFilterChange(setSearchTerm, e.target.value)
                }
                className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-200 rounded-none focus:outline-none focus:border-amber-500 focus:bg-white transition-all text-sm"
              />
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
              {searchTerm && (
                <button
                  onClick={() => handleFilterChange(setSearchTerm, "")}
                  className="absolute right-2.5 top-2 text-stone-400 hover:text-stone-900"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Spacer with count */}
            <div className="flex-1 text-xs uppercase tracking-[0.25em] text-stone-500">
              <span className="text-stone-900 font-semibold">
                {filteredAndSortedProducts.length}
              </span>{" "}
              {filteredAndSortedProducts.length === 1 ? "product" : "products"}
            </div>

            {/* Category (compact dropdown) */}
            <div className="relative">
              <select
                value={filterCategory}
                onChange={(e) =>
                  handleFilterChange(setFilterCategory, e.target.value)
                }
                className="appearance-none pl-3 pr-8 py-2 bg-stone-50 border border-stone-200 rounded-none focus:outline-none focus:border-amber-500 text-sm cursor-pointer capitalize"
              >
                {uniqueCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === "all" ? "All Categories" : cat}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-stone-400 absolute right-2.5 top-2.5 pointer-events-none" />
            </div>

            {/* Sort (compact dropdown) */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => handleFilterChange(setSortBy, e.target.value)}
                className="appearance-none pl-3 pr-8 py-2 bg-stone-50 border border-stone-200 rounded-none focus:outline-none focus:border-amber-500 text-sm cursor-pointer"
              >
                <option value="default">Featured</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Top Rated</option>
                <option value="name">Name: A-Z</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-stone-400 absolute right-2.5 top-2.5 pointer-events-none" />
            </div>

            {/* Clear */}
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="px-3 py-2 text-xs uppercase tracking-widest text-stone-500 hover:text-amber-700 transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* === PRODUCTS SECTION === */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {/* Mobile: Active filter chips */}
        {hasActiveFilters && (
          <div className="mb-5 flex flex-wrap items-center gap-2 md:hidden">
            <span className="text-[10px] uppercase tracking-widest text-stone-400">
              Active:
            </span>
            {searchTerm && (
              <button
                onClick={() => handleFilterChange(setSearchTerm, "")}
                className="inline-flex items-center gap-1.5 bg-stone-900 text-white px-2.5 py-1 text-xs"
              >
                "{searchTerm}"
                <X className="w-3 h-3" />
              </button>
            )}
            {filterCategory !== "all" && (
              <button
                onClick={() => handleFilterChange(setFilterCategory, "all")}
                className="inline-flex items-center gap-1.5 bg-stone-900 text-white px-2.5 py-1 text-xs capitalize"
              >
                {filterCategory}
                <X className="w-3 h-3" />
              </button>
            )}
            {sortBy !== "default" && (
              <button
                onClick={() => handleFilterChange(setSortBy, "default")}
                className="inline-flex items-center gap-1.5 bg-stone-900 text-white px-2.5 py-1 text-xs uppercase tracking-wider"
              >
                {sortBy.replace("-", " ")}
                <X className="w-3 h-3" />
              </button>
            )}
            <button
              onClick={clearFilters}
              className="text-xs text-amber-700 underline ml-1"
            >
              Clear all
            </button>
          </div>
        )}

        {/* Desktop: Section header */}
        <div className="hidden md:flex items-end justify-between border-b border-stone-200 pb-6 mb-8">
          <div>
            <p className="text-[11px] uppercase tracking-[0.25em] text-amber-700 mb-1">
              The Collection
            </p>
            <h2 className="text-2xl font-semibold text-stone-900 md:text-3xl">
              {filteredAndSortedProducts.length}{" "}
              <span className="text-stone-500 font-normal">
                {filteredAndSortedProducts.length === 1 ? "product" : "products"}
              </span>
            </h2>
          </div>
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-stone-500 hover:text-amber-700 transition-colors"
            >
              <X className="w-3 h-3" />
              Clear Filters
            </button>
          )}
        </div>

        {/* Grid */}
        {filteredAndSortedProducts.length > 0 ? (
          <>
            <div className="grid grid-cols-2 gap-3 md:gap-4 md:grid-cols-3 lg:grid-cols-4">
              {filteredAndSortedProducts.map((product, index) => (
                <ProductCard
                  key={product._id || product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                  index={index}
                />
              ))}
            </div>

            {/* Pagination */}
            <div className="mt-12 md:mt-16 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-stone-200 pt-6 md:pt-8">
              <div className="text-[10px] md:text-xs uppercase tracking-[0.25em] text-stone-500">
                Page{" "}
                <span className="text-stone-900 font-semibold">
                  {String(currentPage).padStart(2, "0")}
                </span>{" "}
                of{" "}
                <span className="text-stone-900 font-semibold">
                  {String(totalPages).padStart(2, "0")}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setCurrentPage((prev) => Math.max(prev - 1, 1));
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  disabled={currentPage === 1}
                  className={`inline-flex items-center gap-1.5 px-3 md:px-5 py-2 md:py-2.5 text-[10px] md:text-xs font-semibold uppercase tracking-widest border transition-all ${
                    currentPage === 1
                      ? "border-stone-200 text-stone-300 cursor-not-allowed"
                      : "border-stone-300 text-stone-700 hover:bg-stone-900 hover:text-white hover:border-stone-900"
                  }`}
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span className="hidden sm:inline">Prev</span>
                </button>

                <div className="hidden md:flex items-center gap-1">
                  {[...Array(totalPages)].slice(0, 5).map((_, i) => {
                    const pageNum = i + 1;
                    const isActive = pageNum === currentPage;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => {
                          setCurrentPage(pageNum);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className={`w-10 h-10 text-xs font-semibold transition-all ${
                          isActive
                            ? "bg-stone-900 text-white"
                            : "text-stone-600 hover:bg-stone-100"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                {/* Mobile page indicator */}
                <div className="md:hidden flex items-center px-3 py-2 bg-stone-900 text-white text-xs font-semibold tabular-nums">
                  {String(currentPage).padStart(2, "0")} /{" "}
                  {String(totalPages).padStart(2, "0")}
                </div>

                <button
                  onClick={() => {
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages));
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  disabled={currentPage === totalPages}
                  className={`inline-flex items-center gap-1.5 px-3 md:px-5 py-2 md:py-2.5 text-[10px] md:text-xs font-semibold uppercase tracking-widest border transition-all ${
                    currentPage === totalPages
                      ? "border-stone-200 text-stone-300 cursor-not-allowed"
                      : "border-stone-300 text-stone-700 hover:bg-stone-900 hover:text-white hover:border-stone-900"
                  }`}
                >
                  <span className="hidden sm:inline">Next</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 md:py-24 bg-white border border-dashed border-stone-300">
            <div className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-stone-100 flex items-center justify-center mb-5 md:mb-6">
              <Search className="w-6 h-6 md:w-7 md:h-7 text-stone-400" />
            </div>
            <h3 className="text-lg md:text-xl font-medium text-stone-900 mb-2">
              No products found
            </h3>
            <p className="text-stone-500 mb-6 md:mb-8 text-center max-w-xs md:max-w-sm text-sm md:text-base px-4">
              We couldn't find any matches for your search. Try adjusting your
              filters.
            </p>
            <button
              onClick={clearFilters}
              className="inline-flex items-center gap-2 px-5 md:px-6 py-2.5 md:py-3 bg-stone-900 text-white text-[11px] md:text-xs font-semibold uppercase tracking-widest hover:bg-amber-500 hover:text-stone-900 transition-colors"
            >
              Reset All Filters
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* === MOBILE FILTER DRAWER === */}
      <MobileFilterDrawer
        open={isFilterDrawerOpen}
        onClose={() => setIsFilterDrawerOpen(false)}
        filters={{ sortBy, filterCategory, filterPrice }}
        onChange={handleDrawerFilterChange}
        onClear={() => {
          clearFilters();
          setIsFilterDrawerOpen(false);
        }}
        uniqueCategories={uniqueCategories}
        resultCount={filteredAndSortedProducts.length}
      />
    </div>
  );
};

export default AllProductsPage;