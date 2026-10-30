"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { ShoppingCart, Loader2, ArrowRight, Star, PackageOpen, ArrowUp } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "@studio-freight/lenis";
import { buildProductSlug } from "@/lib/slug";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

// ============ PRODUCT CARD ============
const ProductCard = ({ product, index, onAddToCart }) => {
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const cardRef = useRef(null);

  const getDisplayImage = (p) => {
    if (p.images?.length) return p.images[0];
    if (p.imageUrls?.length) return p.imageUrls[0];
    if (p.imageUrl) return p.imageUrl;
    return `https://picsum.photos/seed/${p.id || index}/500/500.jpg`;
  };

  const imageSrc = getDisplayImage(product);

  const handleAddToCartClick = (event) => {
    event.preventDefault();
    event.stopPropagation();
    onAddToCart?.(product);
  };

  // Scroll-triggered entrance (replaces setTimeout stagger)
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
  const formatPrice = (val) =>
    typeof val === "string" ? parseFloat(val).toFixed(2) : (val || 0).toFixed(2);

  return (
    <Link
      href={`/product/${buildProductSlug(product)}`}
      className="group block h-full"
    >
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
            unoptimized={imageSrc.includes("ibb.co")}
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
                    ৳{formatPrice(product.finalPrice)}
                  </span>
                  <span className="text-[10px] sm:text-xs text-stone-400 line-through mt-0.5 sm:mt-1">
                    ৳{formatPrice(product.price)}
                  </span>
                </>
              ) : (
                <span className="text-sm sm:text-lg font-semibold text-stone-900 leading-none">
                  ৳{formatPrice(product.finalPrice || product.price)}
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

// ============ SKELETON CARD ============
const SkeletonCard = () => (
  <div className="bg-white border border-stone-200 overflow-hidden">
    <div className="w-full aspect-square bg-stone-100 animate-pulse" />
    <div className="p-3 sm:p-4 space-y-2">
      <div className="h-2.5 bg-stone-100 rounded w-1/2 animate-pulse" />
      <div className="h-3.5 bg-stone-100 rounded w-3/4 animate-pulse" />
      <div className="h-3.5 bg-stone-100 rounded w-1/3 animate-pulse" />
    </div>
  </div>
);

// ============ BANNER ============
const PageBanner = ({ totalCategories, totalProducts }) => {
  const bannerRef = useRef(null);

  useEffect(() => {
    if (!bannerRef.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from("[data-banner-eyebrow]", { y: 30, opacity: 0, duration: 0.8 })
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
        .from("[data-banner-desc]", { y: 20, opacity: 0, duration: 0.7 }, "-=0.5")
        .from(
          "[data-banner-stat]",
          { y: 20, opacity: 0, duration: 0.6, stagger: 0.1 },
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

  const stats = [
    { value: String(totalCategories || 0).padStart(2, "0"), label: "Categories" },
    { value: String(totalProducts || 0).padStart(2, "0"), label: "Products" },
    { value: "100%", label: "Curated" },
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
          {"All Products".split(" ").map((word, i) => (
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
          Curated collections, organized by category — explore everything we
          have to offer, one section at a time.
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

// ============ CATEGORY SECTION ============
const CategorySection = ({ group, sectionIndex, onAddToCart }) => {
  const sectionRef = useRef(null);

  useEffect(() => {
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-cat-header]", {
        y: 30,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          toggleActions: "play none none none",
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [sectionIndex]);

  const products = group.products || [];
  const productCount = products.length;

  return (
    <section ref={sectionRef} className="mb-16 md:mb-24">
      {/* Section header */}
      <div
        data-cat-header
        className="flex items-end justify-between mb-6 md:mb-10 border-b border-stone-200 pb-5"
      >
        <div className="flex items-baseline gap-4 min-w-0">
          <span className="text-[11px] uppercase tracking-[0.25em] text-amber-700 font-medium tabular-nums">
            {String(sectionIndex + 1).padStart(2, "0")}
          </span>
          <h2 className="text-2xl md:text-4xl font-semibold uppercase tracking-tight text-stone-900 capitalize truncate">
            {group.category}
          </h2>
          <span className="hidden sm:inline text-sm text-stone-400 tabular-nums">
            {productCount} {productCount === 1 ? "item" : "items"}
          </span>
        </div>
        <Link
          href={`/products?category=${encodeURIComponent(group.category)}`}
          className="group hidden sm:inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-stone-600 hover:text-amber-700 transition-colors flex-shrink-0"
        >
          View Category
          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 gap-3 md:gap-4 md:grid-cols-3 lg:grid-cols-4">
        {products.map((product, i) => (
          <ProductCard
            key={product._id || product.id || i}
            product={product}
            index={i}
            onAddToCart={onAddToCart}
          />
        ))}
      </div>

      {/* Mobile "view all" link */}
      <Link
        href={`/products?category=${encodeURIComponent(group.category)}`}
        className="mt-6 inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-amber-700 sm:hidden"
      >
        View all in {group.category}
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </section>
  );
};

// ============ MAIN COMPONENT ============
const AllProducts = ({ onAddToCart }) => {
  const [displayedCategories, setDisplayedCategories] = useState([]);
  const [loadingMore, setLoadingMore] = useState(false);
  const observer = useRef();
  const categoriesPerLoad = 2;

  // --- TanStack Query ---
  const {
    data: apiResponse,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["productsByCategory"],
    queryFn: async () => {
      const response = await fetch("/api/productbycategory");
      if (!response.ok) throw new Error("Failed to fetch products");
      return response.json();
    },
    staleTime: Infinity,
    retry: 1,
  });

  // --- Lenis smooth scroll ---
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

  // --- Initial batch setup ---
  useEffect(() => {
    if (apiResponse?.success && apiResponse?.data) {
      const allGroups = apiResponse.data;
      setDisplayedCategories(allGroups.slice(0, categoriesPerLoad));
    }
  }, [apiResponse]);

  // --- Load more categories ---
  const loadMoreCategories = useCallback(() => {
    if (loadingMore || !apiResponse?.data) return;
    setLoadingMore(true);

    setTimeout(() => {
      const allGroups = apiResponse.data;
      const currentCount = displayedCategories.length;
      const nextCategories = allGroups.slice(
        currentCount,
        currentCount + categoriesPerLoad
      );

      if (nextCategories.length > 0) {
        setDisplayedCategories((prev) => [...prev, ...nextCategories]);
      }
      setLoadingMore(false);
      // Refresh ScrollTrigger after new content renders
      setTimeout(() => ScrollTrigger.refresh(), 100);
    }, 300);
  }, [loadingMore, apiResponse, displayedCategories]);

  // --- Intersection Observer for infinite scroll ---
  const lastCategoryRef = useCallback(
    (node) => {
      if (loadingMore) return;
      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver((entries) => {
        const hasMoreItems =
          displayedCategories.length < (apiResponse?.data?.length || 0);
        if (entries[0].isIntersecting && hasMoreItems) {
          loadMoreCategories();
        }
      });

      if (node) observer.current.observe(node);
    },
    [loadingMore, loadMoreCategories, displayedCategories.length, apiResponse]
  );

  // --- Add to cart ---
  const handleAddToCart = (product) => {
    if (typeof window !== "undefined" && window.fbq) {
      window.fbq("track", "AddToCart", {
        content_name: product.name,
        content_ids: [product.id || product._id],
        content_type: "product",
        value: product.finalPrice || product.price,
        currency: "BDT",
      });
    }
    onAddToCart?.(product);
  };

  // --- Loading state ---
  if (isLoading) {
    return (
      <div className="bg-stone-50 min-h-screen">
        <div className="h-[40vh] bg-[#0c0904]" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 -mt-16">
          <div className="space-y-3 mb-10">
            <div className="h-8 w-1/3 bg-stone-200 animate-pulse" />
            <div className="h-4 w-1/2 bg-stone-200 animate-pulse" />
          </div>
          <div className="grid grid-cols-2 gap-3 md:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {[...Array(8)].map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-stone-50 min-h-screen flex items-center justify-center px-4">
        <div className="text-center py-12 px-6">
          <div className="w-16 h-16 rounded-full bg-rose-50 flex items-center justify-center mb-6">
            <PackageOpen className="w-7 h-7 text-rose-500" />
          </div>
          <h3 className="text-xl font-medium text-stone-900 mb-2">
            Couldn't load products
          </h3>
          <p className="text-stone-500 mb-8 max-w-sm mx-auto text-sm">
            {error.message}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 px-6 py-3 bg-stone-900 text-white text-xs font-semibold uppercase tracking-widest hover:bg-amber-500 hover:text-stone-900 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const allCategories = apiResponse?.data || [];
  const hasMoreItems = displayedCategories.length < allCategories.length;

  // Compute total product count for banner stats
  const totalProducts = allCategories.reduce(
    (sum, g) => sum + (g.products?.length || 0),
    0
  );

  if (displayedCategories.length === 0) {
    return (
      <div className="bg-stone-50 min-h-screen">
        <PageBanner totalCategories={0} totalProducts={0} />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <div className="flex flex-col items-center justify-center py-24 bg-white border border-dashed border-stone-300">
            <div className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center mb-6">
              <PackageOpen className="w-7 h-7 text-stone-400" />
            </div>
            <h3 className="text-xl font-medium text-stone-900 mb-2">
              No products available
            </h3>
            <p className="text-stone-500 mb-8 text-center max-w-sm text-sm">
              We're stocking up. Please check back soon.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-stone-50 min-h-screen">
      <PageBanner
        totalCategories={allCategories.length}
        totalProducts={totalProducts}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        {/* Intro */}
        <div className="mb-12 md:mb-16 border-b border-stone-200 pb-8">
          <p className="text-[11px] uppercase tracking-[0.25em] text-amber-700 mb-2">
            The Collection
          </p>
          <h2 className="text-2xl md:text-4xl font-semibold text-stone-900">
            Browse by Category
          </h2>
          <p className="text-sm md:text-base text-stone-500 mt-3 max-w-2xl">
            Discover our complete range, organized by category. New sections
            load automatically as you scroll.
          </p>
        </div>

        {displayedCategories.map((group, idx) => (
          <div
            key={group.category}
            ref={idx === displayedCategories.length - 1 ? lastCategoryRef : null}
          >
            <CategorySection
              group={group}
              sectionIndex={idx}
              onAddToCart={handleAddToCart}
            />
          </div>
        ))}

        {/* Loading more */}
        {loadingMore && hasMoreItems && (
          <div className="flex flex-col items-center justify-center py-10 border-t border-stone-200">
            <div className="flex items-center gap-3 text-amber-700">
              <Loader2 className="animate-spin h-5 w-5" />
              <span className="text-xs uppercase tracking-[0.25em] font-medium">
                Loading more categories...
              </span>
            </div>
          </div>
        )}

        {/* End of collection */}
        {!hasMoreItems && displayedCategories.length > 0 && (
          <div className="mt-16 pt-10 border-t border-stone-200 text-center">
            <p className="text-[11px] uppercase tracking-[0.3em] text-stone-400 mb-2">
              — End of Collection —
            </p>
            <p className="text-sm text-stone-500 mb-8">
              You've explored all {allCategories.length} categories
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/all-products"
                className="group inline-flex items-center gap-3 px-8 py-4 bg-stone-900 text-white text-xs font-semibold uppercase tracking-[0.2em] hover:bg-amber-500 hover:text-stone-900 transition-colors duration-500"
              >
                See All Products
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="inline-flex items-center gap-2 px-6 py-4 border border-stone-300 text-stone-700 text-xs font-semibold uppercase tracking-[0.2em] hover:bg-stone-900 hover:text-white hover:border-stone-900 transition-colors"
              >
                <ArrowUp className="h-4 w-4" />
                Back to Top
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AllProducts;