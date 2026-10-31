// AllProductsClient.jsx
"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ShoppingCart,
  Loader2,
  ArrowRight,
  Star,
  PackageOpen,
  ArrowUp,
} from "lucide-react";
import { useCart } from "../../context/CartContext";
import { buildProductSlug } from "../../../lib/slug";

// ============ LAZY-LOAD GSAP + LENIS ============
function useAnimationLibs() {
  const [libs, setLibs] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [gsapMod, scrollTriggerMod, lenisMod] = await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
          import("@studio-freight/lenis"),
        ]);
        if (cancelled) return;
        const gsap = gsapMod.default;
        const { ScrollTrigger } = scrollTriggerMod;
        const Lenis = lenisMod.default;
        gsap.registerPlugin(ScrollTrigger);
        setLibs({ gsap, ScrollTrigger, Lenis });
      } catch (err) {
        console.error("Failed to load animation libs:", err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return libs;
}

const formatPrice = (val) =>
  typeof val === "string" ? parseFloat(val).toFixed(2) : (val || 0).toFixed(2);

// ============ PRODUCT CARD (GSAP removed — CSS-only) ============
const ProductCard = ({ product, index, onAddToCart }) => {
  const [isImageLoaded, setIsImageLoaded] = useState(false);

  const getDisplayImage = (p) => {
    if (p.imageUrls?.length) return p.imageUrls[0];
    if (p.images?.length) return p.images[0];
    if (p.imageUrl) return p.imageUrl;
    return `https://picsum.photos/seed/${p.id || index}/500/500.jpg`;
  };

  const imageSrc = getDisplayImage(product);
  const rating = product.rating || 0;
  const discount = product.discount || 0;

  const handleAddToCartClick = (event) => {
    event.preventDefault();
    event.stopPropagation();
    onAddToCart?.(product);
  };

  return (
    <Link
      href={`/product/${product.slug || buildProductSlug(product)}`}
      className="group block h-full"
      prefetch
    >
      <div className="relative bg-white overflow-hidden h-full flex flex-col border border-stone-200/70 transition-all duration-500 hover:border-amber-300 hover:shadow-[0_20px_40px_-15px_rgba(120,53,15,0.25)]">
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
              <Star key={i} className={`w-2.5 h-2.5 sm:w-3 sm:h-3 ${i < Math.floor(rating) ? "fill-amber-400 text-amber-400" : "text-stone-300"}`} />
            ))}
            <span className="ml-1 text-[10px] sm:text-[11px] text-stone-500">({rating})</span>
          </div>
          <div className="mt-auto flex items-end justify-between gap-2">
            <div className="flex flex-col min-w-0">
              {discount > 0 ? (
                <>
                  <span className="text-sm sm:text-lg font-semibold text-stone-900 leading-none">৳{formatPrice(product.finalPrice)}</span>
                  <span className="text-[10px] sm:text-xs text-stone-400 line-through mt-0.5 sm:mt-1">৳{formatPrice(product.price)}</span>
                </>
              ) : (
                <span className="text-sm sm:text-lg font-semibold text-stone-900 leading-none">৳{formatPrice(product.finalPrice || product.price)}</span>
              )}
            </div>
            <button type="button" onClick={handleAddToCartClick} className="md:hidden flex-shrink-0 p-2 rounded-full bg-amber-50 text-amber-700 active:bg-amber-500 active:text-stone-900 transition-colors" aria-label="Add to cart">
              <ShoppingCart className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
};

// ============ PAGE BANNER (GSAP lazy-loaded) ============
const PageBanner = ({ totalCategories, totalProducts, animLibs }) => {
  const bannerRef = useRef(null);

  useEffect(() => {
    if (!animLibs || !bannerRef.current) return;
    const { gsap, ScrollTrigger } = animLibs;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from("[data-banner-eyebrow]", { y: 30, opacity: 0, duration: 0.8 })
        .from("[data-banner-title] span", { yPercent: 120, opacity: 0, duration: 1, stagger: 0.08, ease: "power4.out" }, "-=0.4")
        .from("[data-banner-desc]", { y: 20, opacity: 0, duration: 0.7 }, "-=0.5")
        .from("[data-banner-stat]", { y: 20, opacity: 0, duration: 0.6, stagger: 0.1 }, "-=0.4");

      gsap.to("[data-banner-glow]", {
        yPercent: 30,
        ease: "none",
        scrollTrigger: { trigger: bannerRef.current, start: "top top", end: "bottom top", scrub: true },
      });
    }, bannerRef);
    return () => ctx.revert();
  }, [animLibs]);

  const stats = [
    { value: String(totalCategories || 0).padStart(2, "0"), label: "Categories" },
    { value: String(totalProducts || 0).padStart(2, "0"), label: "Products" },
    { value: "100%", label: "Curated" },
  ];

  return (
    <section ref={bannerRef} className="relative overflow-hidden bg-[#0c0904] pt-28 pb-16 md:pt-40 md:pb-28">
      <div data-banner-glow className="pointer-events-none absolute inset-0 z-0" style={{ background: "radial-gradient(circle at 20% 30%, rgba(217, 168, 79, 0.18), transparent 50%), radial-gradient(circle at 80% 70%, rgba(180, 130, 50, 0.15), transparent 55%)" }} />
      <div className="pointer-events-none absolute inset-0 z-0 opacity-[0.04]" style={{ backgroundImage: "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)", backgroundSize: "60px 60px" }} />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav data-banner-eyebrow className="mb-4 md:mb-6 text-[10px] md:text-[11px] uppercase tracking-[0.25em] md:tracking-[0.3em] text-amber-300/70">
          <Link href="/" className="hover:text-amber-200 transition-colors">Home</Link>
          <span className="mx-2 text-amber-300/40">/</span>
          <span className="text-amber-200">All Products</span>
        </nav>

        <h1 data-banner-title className="mb-4 md:mb-6 text-4xl font-semibold uppercase leading-[0.95] tracking-tight text-white sm:text-5xl md:text-7xl lg:text-8xl">
          {"All Products".split(" ").map((word, i) => (
            <span key={i} className="inline-block overflow-hidden align-bottom pb-1 md:pb-2 -mb-1 md:-mb-2 mr-2 md:mr-3">
              <span className="inline-block will-change-transform">{word}</span>
            </span>
          ))}
          <span className="text-amber-400">.</span>
        </h1>

        <p data-banner-desc className="max-w-md md:max-w-xl text-sm md:text-lg leading-relaxed text-amber-100/60 mb-8 md:mb-10">
          Curated collections, organized by category — explore everything we have to offer, one section at a time.
        </p>

        <div className="flex flex-wrap gap-6 md:gap-16">
          {stats.map((s) => (
            <div key={s.label} data-banner-stat>
              <div className="text-xl md:text-4xl font-semibold text-amber-400 tabular-nums">{s.value}</div>
              <div className="mt-0.5 md:mt-1 text-[9px] md:text-[11px] uppercase tracking-[0.2em] md:tracking-[0.25em] text-amber-200/50">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-[5] h-12 md:h-20 bg-gradient-to-b from-transparent to-stone-50" />
    </section>
  );
};

// ============ CATEGORY SECTION (GSAP removed — static) ============
const CategorySection = ({ group, sectionIndex, onAddToCart }) => {
  const products = group.products || [];
  const productCount = products.length;

  return (
    <section className="mb-16 md:mb-24">
      <div className="flex items-end justify-between mb-6 md:mb-10 border-b border-stone-200 pb-5">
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
          prefetch
        >
          View Category
          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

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

      <Link
        href={`/products?category=${encodeURIComponent(group.category)}`}
        className="mt-6 inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-amber-700 sm:hidden"
        prefetch
      >
        View all in {group.category}
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </section>
  );
};

// ============ MAIN CLIENT COMPONENT ============
export default function AllProductsClient({ groups, totalCategories, totalProducts }) {
  const { addToCart } = useCart();
  const animLibs = useAnimationLibs();

  // ---- Infinite scroll state (reveals pre-loaded data — no fetch) ----
  const [displayedCount, setDisplayedCount] = useState(2); // start with 2 categories
  const [loadingMore, setLoadingMore] = useState(false);
  const observer = useRef();

  const displayedCategories = groups.slice(0, displayedCount);
  const hasMoreItems = displayedCount < groups.length;

  // ---- Lazy-loaded Lenis smooth scroll ----
  useEffect(() => {
    if (!animLibs) return;
    const { gsap, ScrollTrigger, Lenis } = animLibs;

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
  }, [animLibs]);

  // ---- Load more categories (from pre-loaded array — instant) ----
  const loadMoreCategories = useCallback(() => {
    if (loadingMore || !hasMoreItems) return;
    setLoadingMore(true);

    // Tiny delay for visual feedback (data is already loaded)
    setTimeout(() => {
      setDisplayedCount((prev) => Math.min(prev + 2, groups.length));
      setLoadingMore(false);
    }, 200);
  }, [loadingMore, hasMoreItems, groups.length]);

  // ---- Intersection Observer for infinite scroll ----
  const lastCategoryRef = useCallback(
    (node) => {
      if (loadingMore) return;
      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMoreItems) {
          loadMoreCategories();
        }
      });

      if (node) observer.current.observe(node);
    },
    [loadingMore, loadMoreCategories, hasMoreItems]
  );

  // ---- Add to cart ----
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
    addToCart(product, 1);
  };

  // ---- Empty state ----
  if (!groups || groups.length === 0) {
    return (
      <div className="bg-stone-50 min-h-screen">
        <PageBanner totalCategories={0} totalProducts={0} animLibs={animLibs} />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <div className="flex flex-col items-center justify-center py-24 bg-white border border-dashed border-stone-300">
            <div className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center mb-6">
              <PackageOpen className="w-7 h-7 text-stone-400" />
            </div>
            <h3 className="text-xl font-medium text-stone-900 mb-2">No products available</h3>
            <p className="text-stone-500 mb-8 text-center max-w-sm text-sm">We're stocking up. Please check back soon.</p>
          </div>
        </div>
      </div>
    );
  }

  // ============ RENDER ============
  return (
    <div className="bg-stone-50 min-h-screen">
      <PageBanner
        totalCategories={totalCategories}
        totalProducts={totalProducts}
        animLibs={animLibs}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        {/* Intro */}
        <div className="mb-12 md:mb-16 border-b border-stone-200 pb-8">
          <p className="text-[11px] uppercase tracking-[0.25em] text-amber-700 mb-2">The Collection</p>
          <h2 className="text-2xl md:text-4xl font-semibold text-stone-900">Browse by Category</h2>
          <p className="text-sm md:text-base text-stone-500 mt-3 max-w-2xl">
            Discover our complete range, organized by category. New sections appear automatically as you scroll.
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
              <span className="text-xs uppercase tracking-[0.25em] font-medium">Loading more categories...</span>
            </div>
          </div>
        )}

        {/* End of collection */}
        {!hasMoreItems && displayedCategories.length > 0 && (
          <div className="mt-16 pt-10 border-t border-stone-200 text-center">
            <p className="text-[11px] uppercase tracking-[0.3em] text-stone-400 mb-2">— End of Collection —</p>
            <p className="text-sm text-stone-500 mb-8">You've explored all {totalCategories} categories</p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link href="/all-products" className="group inline-flex items-center gap-3 px-8 py-4 bg-stone-900 text-white text-xs font-semibold uppercase tracking-[0.2em] hover:bg-amber-500 hover:text-stone-900 transition-colors duration-500" prefetch>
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
}