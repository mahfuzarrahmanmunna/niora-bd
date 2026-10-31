// PopularProductClient.jsx
"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ShoppingCart, Star, ArrowRight, PackageOpen } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { buildProductSlug } from "../../../lib/slug";

// ============ LAZY-LOAD GSAP (removed from initial bundle) ============
function useAnimationLibs() {
  const [libs, setLibs] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [gsapMod, scrollTriggerMod] = await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);
        if (cancelled) return;
        const gsap = gsapMod.default;
        const { ScrollTrigger } = scrollTriggerMod;
        gsap.registerPlugin(ScrollTrigger);
        setLibs({ gsap, ScrollTrigger });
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
        {/* Image */}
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

          {/* Discount badge */}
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

        {/* Content */}
        <div className="p-3 sm:p-4 flex-1 flex flex-col">
          <p className="text-[9px] sm:text-[10px] text-amber-700 mb-1 uppercase tracking-[0.2em] sm:tracking-[0.25em] font-medium truncate">
            {product.brand || "Generic"}
          </p>
          <h3 className="text-xs sm:text-sm font-medium text-stone-800 mb-2 sm:mb-3 line-clamp-2 min-h-[2.25rem] sm:min-h-[2.5rem] leading-[1.1] sm:leading-5 group-hover:text-amber-900 transition-colors">
            {product.name}
          </h3>

          {/* Rating */}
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

          {/* Price + mobile add */}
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

// ============ MAIN CLIENT COMPONENT ============
export default function PopularProductClient({ products }) {
  const { addToCart } = useCart();
  const headerRef = useRef(null);
  const animLibs = useAnimationLibs();

  // ---- Add to cart handler (uses useCart directly) ----
  const handleAddToCart = (product) => {
    addToCart(product, 1);
  };

  // ---- Lazy-loaded GSAP header animation ----
  useEffect(() => {
    if (!animLibs || !headerRef.current || !products.length) return;
    const { gsap } = animLibs;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        scrollTrigger: {
          trigger: headerRef.current,
          start: "top 85%",
          toggleActions: "play none none none",
        },
      });
      tl.from("[data-eyebrow]", { y: 20, opacity: 0, duration: 0.6 })
        .from(
          "[data-title] span",
          {
            yPercent: 120,
            opacity: 0,
            duration: 0.9,
            stagger: 0.08,
            ease: "power4.out",
          },
          "-=0.3"
        )
        .from("[data-view-all]", { x: -10, opacity: 0, duration: 0.6 }, "-=0.5");
    }, headerRef);
    return () => ctx.revert();
  }, [animLibs, products]);

  // ---- Empty state ----
  if (!products || products.length === 0) {
    return (
      <section className="bg-stone-50 py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-center py-16 bg-white border border-dashed border-stone-300">
            <div className="w-14 h-14 rounded-full bg-stone-100 flex items-center justify-center mb-5">
              <PackageOpen className="w-6 h-6 text-stone-400" />
            </div>
            <h3 className="text-lg font-medium text-stone-900 mb-2">
              No popular products yet
            </h3>
            <p className="text-stone-500 mb-6 text-center max-w-sm text-sm">
              We're stocking up on our most-loved items. Check back soon.
            </p>
            <Link
              href="/all-products"
              className="inline-flex items-center gap-2 px-6 py-3 bg-stone-900 text-white text-xs font-semibold uppercase tracking-widest hover:bg-amber-500 hover:text-stone-900 transition-colors"
            >
              Browse All Products
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  // ============ RENDER ============
  return (
    <section className="bg-stone-50 py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* ===== HEADER ===== */}
        <div
          ref={headerRef}
          className="flex items-end justify-between mb-10 md:mb-14 border-b border-stone-200 pb-6"
        >
          <div>
            <p
              data-eyebrow
              className="text-[11px] uppercase tracking-[0.25em] text-amber-700 mb-2"
            >
              Most Loved
            </p>
            <h2
              data-title
              className="text-2xl md:text-4xl font-semibold uppercase tracking-tight text-stone-900"
            >
              {"Popular Products".split(" ").map((word, i) => (
                <span
                  key={i}
                  className="inline-block overflow-hidden align-bottom pb-1 md:pb-2 -mb-1 md:-mb-2 mr-2 md:mr-3"
                >
                  <span className="inline-block will-change-transform">
                    {word}
                  </span>
                </span>
              ))}
              <span className="text-amber-400">.</span>
            </h2>
          </div>

          <Link
            data-view-all
            href="/all-products"
            className="group hidden sm:inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-stone-600 hover:text-amber-700 transition-colors flex-shrink-0"
            prefetch
          >
            View All
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Mobile view all link */}
        <Link
          href="/all-products"
          className="mb-6 inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-amber-700 sm:hidden"
          prefetch
        >
          View All Products
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>

        {/* ===== GRID ===== */}
        <div className="grid grid-cols-2 gap-3 md:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product, i) => (
            <ProductCard
              key={product._id || product.id || i}
              product={product}
              index={i}
              onAddToCart={handleAddToCart}
            />
          ))}
        </div>

        {/* ===== FOOTER CTA ===== */}
        <div className="mt-12 text-center">
          <Link
            href="/all-products"
            className="group inline-flex items-center gap-3 px-8 py-4 bg-stone-900 text-white text-xs font-semibold uppercase tracking-[0.2em] hover:bg-amber-500 hover:text-stone-900 transition-colors duration-500"
            prefetch
          >
            Browse All Products
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}