// app/product/[slug]/page.jsx
"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Star,
  ShoppingCart,
  Heart,
  Truck,
  Shield,
  RefreshCw,
  Minus,
  Plus,
  Check,
  ZoomIn,
  Share2,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Package,
  ArrowLeft,
  ArrowRight,
  Lock,
  Phone,
  Loader2,
  X,
  Maximize2,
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

// ============================================================
// DATALAYER HELPER
// ============================================================
const pushDataLayer = (eventData) => {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ ecommerce: null });
  window.dataLayer.push(eventData);
};

// ============ SKELETON ============
const ProductSkeleton = () => (
  <div className="bg-stone-50 min-h-screen pb-24 md:pb-0">
    <div className="h-14 bg-[#0c0904]" />
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 md:py-10">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12">
        <div className="aspect-square bg-stone-200 animate-pulse" />
        <div className="space-y-4">
          <div className="h-3 w-1/4 bg-stone-200 animate-pulse" />
          <div className="h-10 w-3/4 bg-stone-200 animate-pulse" />
          <div className="h-4 w-1/3 bg-stone-200 animate-pulse" />
          <div className="h-8 w-1/3 bg-stone-200 animate-pulse" />
          <div className="h-24 w-full bg-stone-200 animate-pulse" />
          <div className="h-12 w-full bg-stone-200 animate-pulse" />
          <div className="h-12 w-full bg-stone-200 animate-pulse" />
        </div>
      </div>
    </div>
  </div>
);

// ============ FULLSCREEN IMAGE VIEWER (mobile + desktop) ============
const FullscreenImageViewer = ({
  images,
  initialIndex,
  isOpen,
  onClose,
  productName,
}) => {
  const [index, setIndex] = useState(initialIndex);
  const [scale, setScale] = useState(1);
  const [translate, setTranslate] = useState({ x: 0, y: 0 });
  const touchStartRef = useRef({ x: 0, y: 0, distance: 0 });
  const pinchStartRef = useRef({ distance: 0, scale: 1 });
  const containerRef = useRef(null);

  // Sync index when opened
  useEffect(() => {
    if (isOpen) {
      setIndex(initialIndex);
      setScale(1);
      setTranslate({ x: 0, y: 0 });
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen, initialIndex]);

  // Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, index]);

  if (!isOpen) return null;

  const prev = () => {
    setIndex((i) => (i === 0 ? images.length - 1 : i - 1));
    setScale(1);
    setTranslate({ x: 0, y: 0 });
  };
  const next = () => {
    setIndex((i) => (i === images.length - 1 ? 0 : i + 1));
    setScale(1);
    setTranslate({ x: 0, y: 0 });
  };

  // Touch handlers for pinch-zoom + swipe
  const getDistance = (touches) => {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const handleTouchStart = (e) => {
    if (e.touches.length === 2) {
      pinchStartRef.current = {
        distance: getDistance(e.touches),
        scale: scale,
      };
    } else if (e.touches.length === 1) {
      touchStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
        distance: 0,
      };
    }
  };

  const handleTouchMove = (e) => {
    if (e.touches.length === 2) {
      e.preventDefault();
      const dist = getDistance(e.touches);
      const newScale = Math.max(
        1,
        Math.min(4, (pinchStartRef.current.scale * dist) / pinchStartRef.current.distance)
      );
      setScale(newScale);
      if (newScale === 1) setTranslate({ x: 0, y: 0 });
    } else if (e.touches.length === 1 && scale === 1) {
      const dx = e.touches[0].clientX - touchStartRef.current.x;
      touchStartRef.current.distance = dx;
    }
  };

  const handleTouchEnd = () => {
    if (scale === 1 && Math.abs(touchStartRef.current.distance) > 50) {
      if (touchStartRef.current.distance > 0) prev();
      else next();
    }
    touchStartRef.current = { x: 0, y: 0, distance: 0 };
  };

  // Mouse wheel zoom (desktop)
  const handleWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.2 : 0.2;
    setScale((s) => Math.max(1, Math.min(4, s + delta)));
  };

  // Mouse drag pan (when zoomed)
  const handleMouseDown = (e) => {
    if (scale === 1) return;
    const startX = e.clientX - translate.x;
    const startY = e.clientY - translate.y;
    const handleMove = (ev) => {
      setTranslate({
        x: ev.clientX - startX,
        y: ev.clientY - startY,
      });
    };
    const handleUp = () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseup", handleUp);
    };
    window.addEventListener("mousemove", handleMove);
    window.addEventListener("mouseup", handleUp);
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm flex items-center justify-center"
      ref={containerRef}
    >
      {/* Top bar */}
      <div className="absolute top-0 inset-x-0 z-10 flex items-center justify-between px-4 py-4 bg-gradient-to-b from-black/70 to-transparent">
        <span className="text-xs uppercase tracking-[0.25em] text-amber-300 tabular-nums">
          {String(index + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
        </span>
        <button
          onClick={onClose}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-colors"
          aria-label="Close viewer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Image */}
      <div
        className="relative w-full h-full flex items-center justify-center overflow-hidden touch-none"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
      >
        <div
          className="relative w-full h-full transition-transform duration-100 ease-out"
          style={{
            transform: `translate(${translate.x}px, ${translate.y}px) scale(${scale})`,
            transformOrigin: "center center",
          }}
        >
          <Image
            src={images[index]}
            alt={`${productName} - Image ${index + 1}`}
            fill
            className="object-contain"
            sizes="100vw"
            priority
            unoptimized={images[index].includes("ibb.co")}
          />
        </div>
      </div>

      {/* Side arrows (desktop) */}
      <button
        onClick={prev}
        className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 h-12 w-12 items-center justify-center rounded-full bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-colors"
        aria-label="Previous image"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        onClick={next}
        className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 h-12 w-12 items-center justify-center rounded-full bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-colors"
        aria-label="Next image"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* Thumbnails strip (bottom) */}
      <div className="absolute bottom-0 inset-x-0 z-10 bg-gradient-to-t from-black/80 to-transparent pt-8 pb-6 px-4">
        <div className="flex gap-2 justify-center overflow-x-auto max-w-2xl mx-auto">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => {
                setIndex(i);
                setScale(1);
                setTranslate({ x: 0, y: 0 });
              }}
              className={`relative flex-shrink-0 w-14 h-14 md:w-16 md:h-16 overflow-hidden border-2 transition-colors ${
                i === index
                  ? "border-amber-500"
                  : "border-white/20 hover:border-white/50"
              }`}
            >
              <Image
                src={img}
                alt={`Thumbnail ${i + 1}`}
                fill
                className="object-cover"
                sizes="64px"
                unoptimized={img.includes("ibb.co")}
              />
            </button>
          ))}
        </div>
      </div>

      {/* Mobile swipe hint (only when not zoomed) */}
      {scale === 1 && (
        <div className="md:hidden absolute bottom-24 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-[0.2em] text-white/40 pointer-events-none">
          Swipe to navigate · Pinch to zoom
        </div>
      )}
    </div>
  );
};

// ============ RELATED PRODUCT CARD ============
const RelatedProductCard = ({ product, onAddToCart, index }) => {
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const cardRef = useRef(null);
  const slug = buildProductSlug(product);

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

  useEffect(() => {
    if (!cardRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from(cardRef.current, {
        y: 30,
        opacity: 0,
        duration: 0.6,
        delay: (index % 4) * 0.06,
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
    <Link href={`/product/${slug}`} className="group block h-full">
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
            sizes="(max-width: 768px) 50vw, 25vw"
            className={`object-cover group-hover:scale-110 transition-transform duration-[800ms] ease-out relative z-10 ${
              isImageLoaded ? "opacity-100" : "opacity-0"
            }`}
            onLoad={() => setIsImageLoaded(true)}
            priority={index < 4}
            unoptimized={imageSrc.includes("ibb.co")}
          />
          {discount > 0 && (
            <div className="absolute top-2 left-2 z-20 bg-amber-500 text-stone-900 text-[9px] sm:text-[10px] font-bold px-2 py-0.5 uppercase tracking-wider shadow-md">
              -{discount}%
            </div>
          )}
        </div>
        <div className="p-3 sm:p-4 flex-1 flex flex-col">
          <p className="text-[9px] sm:text-[10px] text-amber-700 mb-1 uppercase tracking-[0.2em] sm:tracking-[0.25em] font-medium truncate">
            {product.brand || "Generic"}
          </p>
          <h3 className="text-xs sm:text-sm font-medium text-stone-800 mb-2 line-clamp-2 min-h-[2.25rem] leading-[1.1] group-hover:text-amber-900 transition-colors">
            {product.name}
          </h3>
          <div className="flex items-center gap-0.5 mb-2">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-2.5 h-2.5 ${
                  i < Math.floor(rating)
                    ? "fill-amber-400 text-amber-400"
                    : "text-stone-300"
                }`}
              />
            ))}
          </div>
          <div className="mt-auto flex items-end justify-between gap-2">
            <div className="flex flex-col min-w-0">
              {discount > 0 ? (
                <>
                  <span className="text-sm font-semibold text-stone-900 leading-none">
                    ৳{formatPrice(product.finalPrice)}
                  </span>
                  <span className="text-[10px] text-stone-400 line-through mt-0.5">
                    ৳{formatPrice(product.price)}
                  </span>
                </>
              ) : (
                <span className="text-sm font-semibold text-stone-900 leading-none">
                  ৳{formatPrice(product.finalPrice || product.price)}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={handleAddToCartClick}
              className="flex-shrink-0 p-2 rounded-full bg-amber-50 text-amber-700 active:bg-amber-500 active:text-stone-900 transition-colors"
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

// ============ SECTION WRAPPER ============
const DetailSection = ({ id, eyebrow, title, children, className = "" }) => {
  const sectionRef = useRef(null);

  useEffect(() => {
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 82%",
          toggleActions: "play none none none",
        },
      });
      tl.from("[data-section-eyebrow]", { y: 20, opacity: 0, duration: 0.6 })
        .from(
          "[data-section-title] span",
          {
            yPercent: 120,
            opacity: 0,
            duration: 0.9,
            stagger: 0.08,
            ease: "power4.out",
          },
          "-=0.3"
        )
        .from(
          "[data-section-body] > *",
          { y: 30, opacity: 0, duration: 0.7, stagger: 0.08 },
          "-=0.5"
        );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id={id}
      className={`scroll-mt-24 py-10 md:py-16 border-b border-stone-200 ${className}`}
    >
      <div className="mb-6 md:mb-10">
        {eyebrow && (
          <p
            data-section-eyebrow
            className="text-[10px] md:text-[11px] uppercase tracking-[0.25em] text-amber-700 mb-2"
          >
            {eyebrow}
          </p>
        )}
        <h2
          data-section-title
          className="text-2xl md:text-4xl font-semibold uppercase tracking-tight text-stone-900"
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
        </h2>
      </div>
      <div data-section-body>{children}</div>
    </section>
  );
};

// ============ MAIN COMPONENT ============
const ProductDetails = () => {
  const { data: session } = useSession();
  const { addToCart } = useCart();
  const params = useParams();
  const router = useRouter();

  const slug = params.slug;
  const PHONE_NUMBER = "+880 1314-181695";
  const PHONE_TEL = "+8801314181695";

  // Product state
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [isBuyingNow, setIsBuyingNow] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [isWishlist, setIsWishlist] = useState(false);
  const [showZoom, setShowZoom] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });
  const [expandedSpecs, setExpandedSpecs] = useState(false);
  const [shippingLocation, setShippingLocation] = useState("inside");
  const [notification, setNotification] = useState(null);

  // Image viewer state
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(0);

  // Mobile sticky bar visibility
  const [showStickyBar, setShowStickyBar] = useState(true);
  const lastScrollY = useRef(0);

  // Reviews pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const reviewsPerPage = 6;

  const fileInputRef = useRef(null);
  const imageRef = useRef(null);
  const galleryRef = useRef(null);
  const infoRef = useRef(null);
  const relatedRef = useRef(null);

  const [reviewForm, setReviewForm] = useState({
    name: "",
    email: "",
    rating: 5,
    title: "",
    comment: "",
    profileImage: null,
    profileImagePreview: "/placeholder-avatar.png",
  });
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // ---------- Notification helper ----------
  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // ---------- Open fullscreen viewer ----------
  const openViewer = (idx) => {
    setViewerIndex(idx);
    setViewerOpen(true);
  };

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

  // ---------- Hide sticky bar on scroll down (mobile) ----------
  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      if (y > lastScrollY.current + 10 && y > 600) {
        setShowStickyBar(false);
      } else if (y < lastScrollY.current - 10) {
        setShowStickyBar(true);
      }
      lastScrollY.current = y;
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // ---------- Fetch product ----------
  useEffect(() => {
    const fetchProductData = async () => {
      if (!slug) return;
      try {
        setIsLoading(true);
        const productResponse = await fetch(
          `/api/products/slug/${encodeURIComponent(slug)}`
        );
        const productData = await productResponse.json();

        if (!productResponse.ok || !productData.success) {
          throw new Error(productData?.message || "Product not found");
        }

        const foundProduct = productData.data;
        setProduct(foundProduct);

        pushDataLayer({
          event: "view_item",
          ecommerce: {
            currency: "BDT",
            value: foundProduct.finalPrice || foundProduct.price || 0,
            items: [
              {
                item_id: foundProduct._id || foundProduct.id,
                item_name: foundProduct.name,
                item_brand: foundProduct.brand || "",
                item_category: foundProduct.category || "",
                item_variant: foundProduct.color || foundProduct.shade || "",
                price: foundProduct.finalPrice || foundProduct.price || 0,
                currency: "BDT",
                quantity: 1,
                discount: foundProduct.discount || 0,
                index: 1,
                item_stock: foundProduct.stock || 0,
                item_volume: foundProduct.volume || "",
                item_rating: foundProduct.rating || 0,
                item_url: `/product/${slug}`,
                item_image:
                  foundProduct.images?.[0] ||
                  foundProduct.imageUrls?.[0] ||
                  foundProduct.imageUrl ||
                  "",
              },
            ],
          },
        });

        if (typeof window !== "undefined" && window.fbq) {
          window.fbq("track", "ViewContent", {
            content_ids: [foundProduct._id],
            content_name: foundProduct.name,
            content_type: "product",
            content_category: foundProduct.category,
            value: foundProduct.finalPrice || foundProduct.price,
            currency: "BDT",
          });
        }

        try {
          const allRes = await fetch("/api/products?limit=5000");
          if (allRes.ok) {
            const allData = await allRes.json();
            const all = allData.data || [];
            const related = all
              .filter(
                (p) =>
                  p.category === foundProduct.category &&
                  buildProductSlug(p) !== slug
              )
              .slice(0, 4);
            setRelatedProducts(related);
          }
        } catch (err) {
          console.error("Failed to fetch related:", err);
        }

        setIsLoading(false);
      } catch (err) {
        setError(err.message);
        setIsLoading(false);
      }
    };

    fetchProductData();
  }, [slug]);

  // ---------- Fetch reviews ----------
  useEffect(() => {
    const fetchReviews = async () => {
      if (!product?._id) return;
      try {
        setReviewsLoading(true);
        const productId = encodeURIComponent(product._id);
        const res = await fetch(`/api/reviews?productId=${productId}`);
        if (!res.ok) throw new Error("Failed to fetch reviews");
        const data = await res.json();
        if (data.success && data.data) {
          setReviews(data.data);
          setTotalPages(Math.ceil(data.data.length / reviewsPerPage));
        } else {
          setReviews([]);
          setTotalPages(0);
        }
      } catch (err) {
        console.error("Failed to fetch reviews:", err);
        setReviews([]);
        setTotalPages(0);
      } finally {
        setReviewsLoading(false);
      }
    };
    fetchReviews();
  }, [product?._id]);

  // ---------- Entrance animations ----------
  useEffect(() => {
    if (isLoading || !product) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from("[data-breadcrumb]", { y: 20, opacity: 0, duration: 0.6 })
        .from("[data-gallery]", { y: 40, opacity: 0, duration: 0.9 }, "-=0.3")
        .from(
          "[data-info] > *",
          { y: 30, opacity: 0, duration: 0.7, stagger: 0.08 },
          "-=0.6"
        );
    });
    return () => ctx.revert();
  }, [isLoading, product]);

  // ---------- Stars renderer ----------
  const renderStars = (rating, interactive = false, onChange = null, size = "normal") => {
    const starSize = size === "small" ? "w-3 h-3" : "w-4 h-4";
    return (
      <div className="flex items-center">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`${starSize} ${
              i < rating ? "fill-amber-400 text-amber-400" : "text-stone-300"
            } ${
              interactive ? "cursor-pointer hover:scale-110 transition-transform" : ""
            }`}
            onClick={() => interactive && onChange && onChange(i + 1)}
          />
        ))}
      </div>
    );
  };

  // ---------- Cart handlers ----------
  const handleAddToCart = async () => {
    if (!product || product.stock === 0) return;
    setIsAddingToCart(true);
    try {
      await addToCart(product, quantity);
      showNotification(`${product.name} added to cart!`);
    } catch (err) {
      console.error("Error adding to cart:", err);
      showNotification(err.message || "Failed to add to cart", "error");
    } finally {
      setIsAddingToCart(false);
    }
    fbq("track", "AddToCart", {
      content_name: product.name,
      content_ids: [product._id],
      content_type: "product",
      value: product.finalPrice || product.price,
      currency: "BDT",
    });
  };

  const handleBuyNow = async () => {
  if (!product || product.stock === 0) return;
  setIsBuyingNow(true);

  const itemPrice = product.finalPrice || product.price || 0;
  const shippingCost =
    shippingLocation === "inside"
      ? product.shipping?.insideDhaka || 0
      : product.shipping?.outsideDhaka || 0;
  const totalValue = itemPrice * quantity + shippingCost;

  const orderDetails = {
    items: [
      {
        productId: product._id,
        name: product.name,
        price: itemPrice,
        quantity,
        imageUrl: product.images?.[0] || product.imageUrl || "",
      },
    ],
    totalPrice: totalValue,
    shippingCost,
    shippingLocation,
    createdAt: new Date().toISOString(),
  };

  localStorage.setItem("pendingOrder", JSON.stringify(orderDetails));

  // Await the navigation — button stays in "Processing..." state
  // until /payment is actually mounted.
  await router.push("/payment");
  // Don't reset isBuyingNow here — the component will unmount on
  // navigation, so the state reset is automatic.
};

  const toggleWishlist = () => {
    const next = !isWishlist;
    setIsWishlist(next);
    showNotification(next ? "Added to wishlist" : "Removed from wishlist");

    if (!product) return;
    pushDataLayer({
      event: next ? "add_to_wishlist" : "remove_from_wishlist",
      ecommerce: {
        currency: "BDT",
        value: product.finalPrice || product.price || 0,
        items: [
          {
            item_id: product._id,
            item_name: product.name,
            item_brand: product.brand || "",
            item_category: product.category || "",
            price: product.finalPrice || product.price || 0,
            currency: "BDT",
            quantity: 1,
          },
        ],
      },
    });

    if (typeof window !== "undefined" && window.fbq && next) {
      window.fbq("track", "AddToWishlist", {
        content_ids: [product._id],
        content_name: product.name,
        content_type: "product",
        value: product.finalPrice || product.price,
        currency: "BDT",
      });
    }
  };

  const handleImageZoom = (e) => {
    if (!imageRef.current) return;
    const { left, top, width, height } = imageRef.current.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomPosition({ x, y });
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: product.name, url });
      } else {
        await navigator.clipboard.writeText(url);
        showNotification("Link copied to clipboard");
      }
    } catch (err) {
      // cancelled
    }
  };

  const handleCallClick = () => {
    navigator.clipboard.writeText(PHONE_NUMBER).then(() => {
      showNotification("Phone number copied!");
    });
  };

  // ---------- Review form ----------
  const handleReviewFormChange = (e) => {
    const { name, value } = e.target;
    setReviewForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setReviewForm((prev) => ({
          ...prev,
          profileImage: reader.result,
          profileImagePreview: reader.result,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setIsSubmittingReview(true);

    try {
      const reviewData = {
        productId: product._id,
        name: reviewForm.name,
        email: reviewForm.email,
        rating: reviewForm.rating,
        title: reviewForm.title,
        comment: reviewForm.comment,
        profileImage: reviewForm.profileImage,
      };

      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reviewData),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to submit review");
      }

      const result = await res.json();
      const newReview = {
        _id: result.data._id,
        name: reviewForm.name,
        profileImage: result.data.profileImage,
        rating: reviewForm.rating,
        title: reviewForm.title,
        comment: reviewForm.comment,
        createdAt: new Date().toISOString(),
        verified: false,
      };

      setReviews((prev) => [newReview, ...prev]);
      setTotalPages(Math.ceil((reviews.length + 1) / reviewsPerPage));
      setReviewForm({
        name: "",
        email: "",
        rating: 5,
        title: "",
        comment: "",
        profileImage: null,
        profileImagePreview: "/placeholder-avatar.png",
      });
      if (fileInputRef.current) fileInputRef.current.value = null;
      showNotification("Thank you for your review!");
    } catch (err) {
      console.error("Error submitting review:", err);
      showNotification("Failed to submit review. Please try again.", "error");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  // ---------- Pagination ----------
  const paginate = (n) => setCurrentPage(n);
  const nextPage = () => setCurrentPage((p) => Math.min(p + 1, totalPages));
  const prevPage = () => setCurrentPage((p) => Math.max(p - 1, 1));
  const indexOfLastReview = currentPage * reviewsPerPage;
  const indexOfFirstReview = indexOfLastReview - reviewsPerPage;
  const currentReviews = reviews.slice(indexOfFirstReview, indexOfLastReview);

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

  // ---------- States ----------
  if (isLoading) return <ProductSkeleton />;

  if (error || !product) {
    return (
      <div className="bg-stone-50 min-h-screen flex items-center justify-center px-4">
        <div className="text-center py-12 px-6">
          <p className="text-rose-700 font-medium mb-4">
            Error: {error || "Product not found"}
          </p>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 px-6 py-3 bg-stone-900 text-white text-xs font-semibold uppercase tracking-widest hover:bg-amber-500 hover:text-stone-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  // ---------- Computed ----------
  const getDisplayImages = (prod) => {
    if (prod.images?.length) return prod.images;
    if (prod.imageUrls?.length) return prod.imageUrls;
    if (prod.imageUrl) return [prod.imageUrl];
    return [
      `https://picsum.photos/seed/${prod.slug || buildProductSlug(prod)}-main/800/800.jpg`,
      `https://picsum.photos/seed/${prod.slug || buildProductSlug(prod)}-alt1/800/800.jpg`,
      `https://picsum.photos/seed/${prod.slug || buildProductSlug(prod)}-alt2/800/800.jpg`,
    ];
  };
  const productImages = getDisplayImages(product);
  const formatPrice = (val) =>
    typeof val === "string" ? parseFloat(val).toFixed(2) : (val || 0).toFixed(2);

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
      : "0.0";

  const sectionNav = [
    { id: "description", label: "Description" },
    { id: "specifications", label: "Specifications" },
    ...(product.ingredients?.length > 0
      ? [{ id: "ingredients", label: "Ingredients" }]
      : []),
    { id: "reviews", label: `Reviews (${reviews.length})` },
  ];

  const currentPrice = product.finalPrice || product.price || 0;

  return (
    <div className="bg-stone-50 min-h-screen pb-20 md:pb-0">
      {/* ====== NOTIFICATION TOAST ====== */}
      {notification && (
        <div
          className={`fixed top-20 right-4 z-[110] px-5 py-3 shadow-2xl transition-all duration-300 text-white text-sm ${
            notification.type === "error"
              ? "bg-rose-600"
              : "bg-[#0c0904] border border-amber-700/40"
          }`}
        >
          <span className="text-amber-300">✓ </span>
          {notification.message}
        </div>
      )}

      {/* ====== FULLSCREEN IMAGE VIEWER ====== */}
      <FullscreenImageViewer
        images={productImages}
        initialIndex={viewerIndex}
        isOpen={viewerOpen}
        onClose={() => setViewerOpen(false)}
        productName={product.name}
      />

      {/* ====== DARK GOLD BREADCRUMB BAR ====== */}
      <div className="bg-[#0c0904] pt-20 md:pt-24">
        <nav
          data-breadcrumb
          className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3 md:py-4"
        >
          <ol className="flex items-center gap-2 text-[10px] md:text-[11px] uppercase tracking-[0.2em] md:tracking-[0.25em] text-amber-300/60 overflow-hidden">
            <li>
              <Link href="/" className="hover:text-amber-200 transition-colors">
                Home
              </Link>
            </li>
            <li className="text-amber-300/30">/</li>
            <li>
              <Link href="/products" className="hover:text-amber-200 transition-colors">
                Products
              </Link>
            </li>
            <li className="text-amber-300/30">/</li>
            <li className="text-amber-200 truncate max-w-[40vw]">{product.name}</li>
          </ol>
        </nav>
      </div>

      {/* ====== MAIN PRODUCT SECTION ====== */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 md:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-16">
          {/* ===== IMAGE GALLERY ===== */}
          <div data-gallery ref={galleryRef} className="space-y-3 md:space-y-4">
            <div
              className="relative overflow-hidden bg-stone-100 aspect-square border border-stone-200 cursor-pointer"
              onClick={() => openViewer(selectedImage)}
              onMouseEnter={() => setShowZoom(true)}
              onMouseLeave={() => setShowZoom(false)}
              onMouseMove={handleImageZoom}
              ref={imageRef}
            >
              <Image
                src={productImages[selectedImage]}
                alt={product.name}
                fill
                className="object-cover transition-transform duration-300"
                style={
                  showZoom
                    ? {
                        transform: "scale(2)",
                        transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%`,
                      }
                    : undefined
                }
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority
                unoptimized={productImages[selectedImage].includes("ibb.co")}
              />

              {product.discount > 0 && (
                <div className="absolute top-3 left-3 md:top-4 md:left-4 z-20 bg-amber-500 text-stone-900 text-[10px] font-bold px-3 py-1.5 uppercase tracking-wider shadow-md">
                  -{product.discount}% Off
                </div>
              )}

              {/* Action buttons */}
              <div className="absolute top-3 right-3 md:top-4 md:right-4 z-20 flex flex-col gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleWishlist();
                  }}
                  className="flex h-10 w-10 items-center justify-center bg-white/95 backdrop-blur-sm border border-stone-200 hover:bg-stone-900 hover:text-white transition-colors"
                  aria-label="Wishlist"
                >
                  <Heart
                    className={`h-4 w-4 ${
                      isWishlist ? "fill-amber-500 text-amber-500" : ""
                    }`}
                  />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleShare();
                  }}
                  className="flex h-10 w-10 items-center justify-center bg-white/95 backdrop-blur-sm border border-stone-200 hover:bg-stone-900 hover:text-white transition-colors"
                  aria-label="Share"
                >
                  <Share2 className="h-4 w-4" />
                </button>
              </div>

              {/* Tap to view (mobile hint) */}
              <div className="md:hidden absolute bottom-3 right-3 z-20 flex items-center gap-1.5 bg-stone-900/80 backdrop-blur-sm text-white text-[9px] uppercase tracking-widest px-2.5 py-1.5">
                <Maximize2 className="h-3 w-3" />
                Tap to View
              </div>

              {/* Hover to zoom (desktop hint) */}
              <div className="hidden md:flex absolute bottom-4 right-4 z-20 items-center gap-2 bg-stone-900/80 backdrop-blur-sm text-white text-[10px] uppercase tracking-widest px-3 py-1.5">
                <ZoomIn className="h-3 w-3" />
                Click to Zoom
              </div>

              {/* Image counter (mobile) */}
              <div className="md:hidden absolute bottom-3 left-3 z-20 bg-stone-900/80 backdrop-blur-sm text-white text-[10px] uppercase tracking-widest px-2.5 py-1.5 tabular-nums">
                {selectedImage + 1} / {productImages.length}
              </div>
            </div>

            {/* Thumbnails */}
            <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
              {productImages.map((img, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`relative overflow-hidden flex-shrink-0 w-14 h-14 md:w-20 md:h-20 border-2 transition-colors ${
                    selectedImage === index
                      ? "border-amber-500"
                      : "border-stone-200 hover:border-stone-400"
                  }`}
                >
                  <Image
                    src={img}
                    alt={`Thumbnail ${index + 1}`}
                    fill
                    className="object-cover"
                    sizes="80px"
                    unoptimized={img.includes("ibb.co")}
                  />
                </button>
              ))}
            </div>

            {/* Trust badges — mobile (compact 3-up) */}
            <div className="md:hidden grid grid-cols-3 gap-2 pt-4 border-t border-stone-200">
              {[
                { icon: Truck, title: "Fast" },
                { icon: RefreshCw, title: "Returns" },
                { icon: Package, title: "Secure" },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <div key={t.title} className="flex flex-col items-center text-center py-2">
                    <Icon className="h-4 w-4 text-amber-700 mb-1" />
                    <span className="text-[9px] uppercase tracking-wider text-stone-600 font-medium">
                      {t.title}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Trust badges — desktop */}
            <div className="hidden lg:grid grid-cols-3 gap-3 pt-6 border-t border-stone-200">
              {[
                { icon: Truck, title: "Fast Delivery", desc: "Inside/Outside Dhaka" },
                { icon: RefreshCw, title: "Easy Returns", desc: "7-day hassle-free" },
                { icon: Package, title: "Secure Packaging", desc: "Damage-free delivery" },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <div key={t.title} className="flex flex-col items-center text-center">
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
          </div>

          {/* ===== PRODUCT INFO ===== */}
          <div data-info ref={infoRef} className="space-y-5 md:space-y-7">
            <div>
              <p className="text-[10px] md:text-[11px] uppercase tracking-[0.25em] text-amber-700 font-medium mb-2">
                {product.brand || "Generic"}
              </p>
              <h1 className="text-2xl md:text-4xl lg:text-5xl font-semibold text-stone-900 leading-[1.05] tracking-tight">
                {product.name}
              </h1>
            </div>

            {/* Rating */}
            <div className="flex items-center gap-3 md:gap-4 pb-4 md:pb-5 border-b border-stone-200">
              <div className="flex items-center">{renderStars(product.rating || 0)}</div>
              <div className="text-xs text-stone-600">
                <span className="font-semibold text-stone-900">
                  {product.rating || 0}
                </span>{" "}
                / 5
              </div>
              <a
                href="#reviews"
                className="text-xs text-stone-500 hover:text-amber-700 transition-colors"
              >
                ({reviews.length} {reviews.length === 1 ? "review" : "reviews"})
              </a>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="text-3xl md:text-4xl font-semibold text-stone-900">
                ৳{formatPrice(currentPrice)}
              </span>
              {product.discount > 0 && (
                <>
                  <span className="text-lg md:text-xl text-stone-400 line-through">
                    ৳{formatPrice(product.price)}
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-wider text-amber-700 bg-amber-50 px-2 py-1">
                    Save ৳{formatPrice(product.price - product.finalPrice)}
                  </span>
                </>
              )}
            </div>

            {/* Description */}
            <p className="text-sm md:text-base text-stone-600 leading-relaxed">
              {product.description}
            </p>

            {/* Stock */}
            <div className="flex items-center gap-2">
              {product.stock > 0 ? (
                <>
                  <div className="w-2 h-2 bg-emerald-500 rounded-full" />
                  <span className="text-xs uppercase tracking-widest text-emerald-700 font-semibold">
                    In Stock
                  </span>
                  <span className="text-xs text-stone-500">
                    — {product.stock} units
                  </span>
                </>
              ) : (
                <>
                  <div className="w-2 h-2 bg-rose-500 rounded-full" />
                  <span className="text-xs uppercase tracking-widest text-rose-700 font-semibold">
                    Out of Stock
                  </span>
                </>
              )}
            </div>

            {/* Sizes */}
            {product.sizes && product.sizes.length > 0 && (
              <div>
                <p className="text-[10px] md:text-[11px] uppercase tracking-[0.25em] text-stone-500 mb-3">
                  Select Size
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      className="min-w-[2.75rem] px-3 md:px-4 py-2 md:py-2.5 border border-stone-300 text-xs font-medium uppercase tracking-wider text-stone-700 hover:border-stone-900 hover:bg-stone-900 hover:text-white transition-colors"
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Color */}
            {product.color && (
              <div>
                <p className="text-[10px] md:text-[11px] uppercase tracking-[0.25em] text-stone-500 mb-3">
                  Color — <span className="text-stone-900 capitalize">{product.color}</span>
                </p>
                <div className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-full border-2 border-stone-300 ring-2 ring-stone-100"
                    style={{ backgroundColor: product.color.toLowerCase() }}
                  />
                </div>
              </div>
            )}

            {/* Quantity + Shipping */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-4">
                <span className="text-[10px] md:text-[11px] uppercase tracking-[0.25em] text-stone-500">
                  Quantity
                </span>
                <div className="flex items-center border border-stone-300">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-2 md:p-2.5 hover:bg-stone-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    disabled={quantity <= 1}
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="px-4 md:px-5 py-2 md:py-2.5 text-sm font-semibold tabular-nums min-w-[2.75rem] md:min-w-[3rem] text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    className="p-2 md:p-2.5 hover:bg-stone-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    disabled={quantity >= product.stock}
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Shipping location selector */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2">
                <span className="text-[10px] md:text-[11px] uppercase tracking-[0.25em] text-stone-500">
                  Delivery Area
                </span>
                <div className="flex items-center gap-4 sm:gap-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="shippingLocation"
                      value="inside"
                      checked={shippingLocation === "inside"}
                      onChange={(e) => setShippingLocation(e.target.value)}
                      className="accent-amber-500"
                    />
                    <span className="text-xs text-stone-700">Inside Dhaka</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="shippingLocation"
                      value="outside"
                      checked={shippingLocation === "outside"}
                      onChange={(e) => setShippingLocation(e.target.value)}
                      className="accent-amber-500"
                    />
                    <span className="text-xs text-stone-700">Outside Dhaka</span>
                  </label>
                </div>
              </div>
              <div className="text-xs text-stone-600">
                <span className="text-amber-700 font-semibold">
                  + ৳
                  {shippingLocation === "inside"
                    ? product.shipping?.insideDhaka || 0
                    : product.shipping?.outsideDhaka || 0}
                </span>{" "}
                <span className="uppercase tracking-widest text-stone-500">
                  Shipping Cost
                </span>
              </div>

              {/* CTAs — desktop only (mobile uses sticky bar) */}
              <div className="hidden md:grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={handleAddToCart}
                  disabled={isAddingToCart || product.stock === 0}
                  className="flex items-center justify-center gap-2 px-6 py-4 bg-amber-500 text-stone-900 text-xs font-semibold uppercase tracking-[0.2em] hover:bg-amber-400 disabled:bg-stone-200 disabled:text-stone-400 disabled:cursor-not-allowed transition-colors"
                >
                  <ShoppingCart className="h-4 w-4" />
                  {isAddingToCart ? "Adding..." : "Add to Cart"}
                </button>
                <button
                  onClick={handleBuyNow}
                  disabled={isBuyingNow || product.stock === 0}
                  className="flex items-center justify-center gap-2 px-6 py-4 bg-stone-900 text-white text-xs font-semibold uppercase tracking-[0.2em] hover:bg-stone-800 disabled:bg-stone-200 disabled:text-stone-400 disabled:cursor-not-allowed transition-colors"
                >
                  {isBuyingNow ? "Processing..." : "Buy Now"}
                </button>
              </div>

              {/* Call us */}
              <a
                href={`tel:${PHONE_TEL}`}
                onClick={handleCallClick}
                className="w-full flex items-center justify-center gap-2 px-6 py-3.5 border border-stone-300 text-stone-700 text-xs font-semibold uppercase tracking-[0.2em] hover:bg-stone-900 hover:text-white hover:border-stone-900 transition-colors"
              >
                <Phone className="h-4 w-4" />
                Call Us — {PHONE_NUMBER}
              </a>
            </div>

            {/* Features */}
            {product.features && (
              <div className="pt-4 border-t border-stone-200">
                <p className="text-[10px] md:text-[11px] uppercase tracking-[0.25em] text-amber-700 mb-4">
                  Key Features
                </p>
                <ul className="space-y-2.5">
                  {(Array.isArray(product.features)
                    ? product.features
                    : typeof product.features === "string"
                    ? product.features.split(",")
                    : [product.features]
                  )
                    .filter(Boolean)
                    .map((feature, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <Check className="h-4 w-4 text-amber-600 flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-stone-700">
                          {typeof feature === "string" ? feature.trim() : feature}
                        </span>
                      </li>
                    ))}
                </ul>
              </div>
            )}

            {/* Shipping & Returns */}
            <div className="border-t border-stone-200 pt-6">
              <p className="text-[10px] md:text-[11px] uppercase tracking-[0.25em] text-amber-700 mb-4">
                Shipping & Returns
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <Truck className="h-5 w-5 text-amber-700 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-semibold text-stone-900">
                      Delivery Charge
                    </h4>
                    <p className="text-xs text-stone-600">
                      Inside Dhaka: ৳{product.shipping?.insideDhaka || 0}
                    </p>
                    <p className="text-xs text-stone-600">
                      Outside Dhaka: ৳{product.shipping?.outsideDhaka || 0}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Package className="h-5 w-5 text-amber-700 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-semibold text-stone-900">
                      Secure Packaging
                    </h4>
                    <p className="text-xs text-stone-600">Damage-free delivery</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ====== IN-PAGE SECTION NAV (sticky) ====== */}
        <div className="sticky top-14 lg:top-[72px] z-30 bg-stone-50/95 backdrop-blur-md border-y border-stone-200 mt-10 md:mt-16 -mx-4 px-4 sm:mx-0 sm:px-0">
          <nav className="flex gap-5 md:gap-10 overflow-x-auto py-3 max-w-7xl mx-auto">
            {sectionNav.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="text-[11px] md:text-xs font-semibold uppercase tracking-[0.2em] whitespace-nowrap text-stone-500 hover:text-amber-700 transition-colors"
              >
                {s.label}
              </a>
            ))}
          </nav>
        </div>

        {/* ====== STACKED SECTIONS ====== */}

        {/* DESCRIPTION */}
        <DetailSection
          id="description"
          eyebrow="Overview"
          title="Product Description"
          className="mt-10 md:mt-16"
        >
          <div className="max-w-3xl space-y-4">
            <p className="text-sm md:text-base text-stone-700 leading-relaxed">
              {product.description}
            </p>
            <p className="text-sm md:text-base text-stone-700 leading-relaxed">
              This product is perfect for those looking for high-quality{" "}
              {product.category?.toLowerCase()} that delivers exceptional results.
              Crafted with care and curated for our customers, it represents the
              standard of quality MR Imperial stands for.
            </p>
          </div>
        </DetailSection>

        {/* SPECIFICATIONS */}
        <DetailSection id="specifications" eyebrow="Details" title="Specifications">
          <div className="bg-white border border-stone-200 p-4 md:p-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12">
              {[
                { label: "Brand", value: product.brand },
                { label: "Category", value: product.category, capitalize: true },
                { label: "Color", value: product.color || "N/A" },
                { label: "Shade", value: product.shade || "N/A" },
                { label: "Volume", value: product.volume || "N/A" },
                { label: "Material", value: product.material || "N/A" },
                {
                  label: "Skin Type",
                  value: product.skinType || "All skin types",
                },
                {
                  label: "Expiration",
                  value: product.expirationDate || "N/A",
                },
              ].map((spec, i, arr) => (
                <div
                  key={spec.label}
                  className={`flex justify-between py-3 md:py-4 border-b border-stone-100 ${
                    i >= arr.length - 2 && arr.length > 4 ? "md:border-b-0" : ""
                  }`}
                >
                  <span className="text-[10px] md:text-xs uppercase tracking-widest text-stone-500">
                    {spec.label}
                  </span>
                  <span
                    className={`text-sm font-medium text-stone-900 ${
                      spec.capitalize ? "capitalize" : ""
                    }`}
                  >
                    {spec.value}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-stone-100">
              <button
                onClick={() => setExpandedSpecs(!expandedSpecs)}
                className="flex items-center justify-between w-full text-[10px] md:text-xs uppercase tracking-widest text-amber-700 font-semibold"
              >
                <span>Additional Information</span>
                {expandedSpecs ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>
              {expandedSpecs && (
                <div className="mt-4 space-y-3 text-sm text-stone-600">
                  <p>
                    This product has been tested and approved by dermatologists
                    for safety and efficacy.
                  </p>
                  <p>
                    Manufactured in a facility that follows strict quality
                    control standards.
                  </p>
                  <p>Recommended for daily use for best results.</p>
                </div>
              )}
            </div>
          </div>
        </DetailSection>

        {/* INGREDIENTS */}
        {product.ingredients?.length > 0 && (
          <DetailSection id="ingredients" eyebrow="What's Inside" title="Ingredients">
            <div className="bg-white border border-stone-200 p-4 md:p-10 max-w-3xl">
              <p className="text-sm md:text-base text-stone-700 leading-relaxed">
                {product.ingredients.join(", ")}
              </p>
            </div>
          </DetailSection>
        )}

        {/* REVIEWS */}
        <DetailSection
          id="reviews"
          eyebrow="Customer Feedback"
          title="Ratings & Reviews"
          className="border-b-0"
        >
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-12">
            {/* Summary */}
            <div className="lg:col-span-1">
              <div className="bg-[#0c0904] p-6 md:p-8 text-center relative overflow-hidden">
                <div
                  className="pointer-events-none absolute inset-0 z-0"
                  style={{
                    background:
                      "radial-gradient(circle at 50% 30%, rgba(217, 168, 79, 0.18), transparent 70%)",
                  }}
                />
                <div className="relative z-10">
                  <p className="text-[10px] uppercase tracking-[0.3em] text-amber-300/70 mb-3">
                    Customer Rating
                  </p>
                  <div className="text-4xl md:text-5xl font-semibold text-amber-400 tabular-nums mb-3">
                    {avgRating}
                  </div>
                  <div className="flex justify-center mb-3">
                    {reviews.length > 0
                      ? renderStars(
                          reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
                        )
                      : renderStars(0)}
                  </div>
                  <p className="text-xs uppercase tracking-widest text-amber-100/60">
                    Based on {reviews.length}{" "}
                    {reviews.length === 1 ? "review" : "reviews"}
                  </p>

                  {reviews.length > 0 && (
                    <div className="mt-6 space-y-1.5 text-left">
                      {[5, 4, 3, 2, 1].map((rating) => {
                        const count = reviews.filter((r) => r.rating === rating).length;
                        const pct = (count / reviews.length) * 100;
                        return (
                          <div key={rating} className="flex items-center gap-2">
                            <span className="text-[10px] text-amber-100/60 w-3">
                              {rating}
                            </span>
                            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                            <div className="flex-1 h-1 bg-amber-900/30 overflow-hidden">
                              <div
                                className="h-full bg-amber-400"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-[10px] text-amber-100/60 w-6 text-right tabular-nums">
                              {count}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Form + list */}
            <div className="lg:col-span-2 space-y-6 md:space-y-8">
              <div className="bg-white border border-stone-200 p-4 md:p-8">
                <p className="text-[10px] md:text-[11px] uppercase tracking-[0.25em] text-amber-700 mb-4">
                  Write a Review
                </p>
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] uppercase tracking-widest text-stone-500 mb-2">
                        Name
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={reviewForm.name}
                        onChange={handleReviewFormChange}
                        required
                        className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 focus:outline-none focus:border-amber-500 focus:bg-white text-sm transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-widest text-stone-500 mb-2">
                        Email
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={reviewForm.email}
                        onChange={handleReviewFormChange}
                        required
                        className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 focus:outline-none focus:border-amber-500 focus:bg-white text-sm transition-all"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-stone-500 mb-2">
                      Rating
                    </label>
                    {renderStars(reviewForm.rating, true, (rating) =>
                      setReviewForm((prev) => ({ ...prev, rating }))
                    )}
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-stone-500 mb-2">
                      Title
                    </label>
                    <input
                      type="text"
                      name="title"
                      value={reviewForm.title}
                      onChange={handleReviewFormChange}
                      required
                      className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 focus:outline-none focus:border-amber-500 focus:bg-white text-sm transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-stone-500 mb-2">
                      Your Review
                    </label>
                    <textarea
                      name="comment"
                      rows="4"
                      value={reviewForm.comment}
                      onChange={handleReviewFormChange}
                      required
                      className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 focus:outline-none focus:border-amber-500 focus:bg-white text-sm transition-all resize-none"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <Image
                      src={reviewForm.profileImagePreview}
                      alt="Profile Preview"
                      width={48}
                      height={48}
                      className="w-12 h-12 rounded-full object-cover border border-stone-200"
                    />
                    <label
                      htmlFor="profile-upload"
                      className="text-xs uppercase tracking-widest text-amber-700 cursor-pointer hover:text-amber-900"
                    >
                      Change Photo
                    </label>
                    <input
                      ref={fileInputRef}
                      id="profile-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmittingReview}
                    className="w-full md:w-auto px-8 py-3 bg-stone-900 text-white text-xs font-semibold uppercase tracking-[0.2em] hover:bg-amber-500 hover:text-stone-900 disabled:bg-stone-300 disabled:cursor-not-allowed transition-colors"
                  >
                    {isSubmittingReview ? "Submitting..." : "Submit Review"}
                  </button>
                </form>
              </div>

              {/* Reviews list */}
              <div className="bg-white border border-stone-200 p-4 md:p-8">
                <div className="flex justify-between items-center mb-6">
                  <p className="text-[10px] md:text-[11px] uppercase tracking-[0.25em] text-amber-700">
                    Customer Reviews
                  </p>
                  <div className="text-[10px] uppercase tracking-widest text-stone-500">
                    {indexOfFirstReview + 1}–
                    {Math.min(indexOfLastReview, reviews.length)} of {reviews.length}
                  </div>
                </div>

                {reviewsLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-7 w-7 animate-spin text-amber-500" />
                  </div>
                ) : currentReviews.length === 0 ? (
                  <p className="text-stone-500 text-center py-8 text-sm">
                    No reviews yet. Be the first to review this product.
                  </p>
                ) : (
                  <>
                    <div className="space-y-6">
                      {currentReviews.map((review) => (
                        <div
                          key={review._id}
                          className="border-b border-stone-100 pb-6 last:border-0"
                        >
                          <div className="flex items-start gap-3 md:gap-4">
                            <Image
                              src={review.profileImage || "/placeholder-avatar.png"}
                              alt={review.name}
                              width={44}
                              height={44}
                              className="w-10 h-10 md:w-11 md:h-11 rounded-full object-cover flex-shrink-0 border border-stone-200"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between mb-1.5 gap-3">
                                <h4 className="text-sm font-semibold text-stone-900 truncate">
                                  {review.name}
                                </h4>
                                <span className="text-[10px] uppercase tracking-widest text-stone-400 flex-shrink-0">
                                  {formatDate(review.createdAt)}
                                </span>
                              </div>
                              <div className="flex items-center mb-2 gap-2">
                                {renderStars(review.rating, false, null, "small")}
                                {review.verified && (
                                  <span className="flex items-center text-[10px] uppercase tracking-widest text-emerald-700">
                                    <Check className="h-3 w-3 mr-1" />
                                    Verified
                                  </span>
                                )}
                              </div>
                              <h5 className="text-sm font-medium text-stone-900 mb-1">
                                {review.title}
                              </h5>
                              <p className="text-sm text-stone-600 leading-relaxed">
                                {review.comment}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {totalPages > 1 && (
                      <div className="flex items-center justify-between mt-8">
                        <div className="text-[10px] uppercase tracking-widest text-stone-500">
                          Page {currentPage} of {totalPages}
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={prevPage}
                            disabled={currentPage === 1}
                            className="p-2 border border-stone-200 text-stone-700 hover:bg-stone-100 disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </button>
                          <div className="flex gap-1">
                            {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                              (n) => (
                                <button
                                  key={n}
                                  onClick={() => paginate(n)}
                                  className={`w-9 h-9 text-xs font-semibold transition-all ${
                                    currentPage === n
                                      ? "bg-stone-900 text-white"
                                      : "text-stone-600 hover:bg-stone-100"
                                  }`}
                                >
                                  {n}
                                </button>
                              )
                            )}
                          </div>
                          <button
                            onClick={nextPage}
                            disabled={currentPage === totalPages}
                            className="p-2 border border-stone-200 text-stone-700 hover:bg-stone-100 disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </DetailSection>

        {/* ====== RELATED PRODUCTS ====== */}
        {relatedProducts.length > 0 && (
          <div ref={relatedRef} className="mt-16 md:mt-28">
            <div className="flex items-end justify-between mb-6 md:mb-10 border-b border-stone-200 pb-5">
              <div>
                <p className="text-[10px] md:text-[11px] uppercase tracking-[0.25em] text-amber-700 mb-2">
                  You May Also Like
                </p>
                <h2 className="text-xl md:text-4xl font-semibold uppercase tracking-tight text-stone-900">
                  More from {product.category}
                  <span className="text-amber-400">.</span>
                </h2>
              </div>
              <Link
                href={`/products?category=${encodeURIComponent(
                  product.category?.toLowerCase() || ""
                )}`}
                className="group hidden sm:inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-stone-600 hover:text-amber-700 transition-colors flex-shrink-0"
              >
                View All
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
              {relatedProducts.map((rp, i) => (
                <RelatedProductCard
                  key={buildProductSlug(rp)}
                  product={rp}
                  index={i}
                  onAddToCart={async (p) => {
                    try {
                      await addToCart(p, 1);
                      showNotification(`${p.name} added to cart!`);
                    } catch (err) {
                      showNotification("Failed to add to cart", "error");
                    }
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ====== MOBILE STICKY ACTION BAR ====== */}
      <div
        className={`md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0c0904] border-t border-amber-900/40 transition-transform duration-300 ${
          showStickyBar ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              "radial-gradient(circle at 50% 0%, rgba(217, 168, 79, 0.15), transparent 70%)",
          }}
        />
        <div className="relative z-10 px-3 py-3 flex items-center gap-2">
          {/* Price (left) */}
          <div className="flex-shrink-0 pr-2 border-r border-amber-900/30">
            <p className="text-[9px] uppercase tracking-widest text-amber-300/60">
              Total
            </p>
            <p className="text-base font-semibold text-white tabular-nums">
              ৳{formatPrice(currentPrice * quantity)}
            </p>
          </div>

          {/* Add to cart (middle) */}
          <button
            onClick={handleAddToCart}
            disabled={isAddingToCart || product.stock === 0}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-amber-500 text-stone-900 text-[11px] font-semibold uppercase tracking-[0.15em] disabled:bg-stone-700 disabled:text-stone-400 disabled:cursor-not-allowed transition-colors"
          >
            <ShoppingCart className="h-4 w-4" />
            {isAddingToCart ? "..." : "Add"}
          </button>

          {/* Buy now (right) */}
          <button
            onClick={handleBuyNow}
            disabled={isBuyingNow || product.stock === 0}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-stone-100 text-stone-900 text-[11px] font-semibold uppercase tracking-[0.15em] disabled:bg-stone-700 disabled:text-stone-400 disabled:cursor-not-allowed transition-colors"
          >
            {isBuyingNow ? "..." : "Buy Now"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;