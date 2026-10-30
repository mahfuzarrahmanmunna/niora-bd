"use client";
import { useState, useEffect, useRef } from "react";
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
  X,
  ZoomIn,
  Share2,
  ChevronDown,
  Package,
  Award,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "@studio-freight/lenis";
import { fbq } from "@/lib/fpixel";
import { buildProductSlug } from "@/lib/slug";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

// ============ SKELETON ============
const ProductSkeleton = () => (
  <div className="bg-stone-50 min-h-screen">
    <div className="h-14 bg-[#0c0904]" />
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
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

// ============ RELATED PRODUCT CARD (matches AllProductsPage) ============
const RelatedProductCard = ({ product, onAddToCart, index }) => {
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
    onAddToCart(product);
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

// ============ MAIN COMPONENT ============
const ProductDetails = () => {
  const { data: session } = useSession();
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [isBuyingNow, setIsBuyingNow] = useState(false);
  const [activeTab, setActiveTab] = useState("description");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [isWishlist, setIsWishlist] = useState(false);
  const [showZoom, setShowZoom] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });
  const [notification, setNotification] = useState(null);

  const fileInputRef = useRef(null);
  const imageRef = useRef(null);
  const galleryRef = useRef(null);
  const infoRef = useRef(null);
  const tabsRef = useRef(null);
  const relatedRef = useRef(null);
  const router = useRouter();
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
  const params = useParams();

  // ---------- Helpers (preserved from original) ----------
  const getUserId = () => {
    if (typeof window === "undefined") return null;
    if (session?.user) {
      return session.user.id || session.user._id || session.user.email;
    }
    let guestId = localStorage.getItem("guestUserId");
    if (!guestId) {
      guestId =
        "guest-" + Date.now() + "-" + Math.random().toString(36).substr(2, 9);
      localStorage.setItem("guestUserId", guestId);
    }
    return guestId;
  };

  const getLocalCart = () => {
    if (typeof window === "undefined") return [];
    const cart = localStorage.getItem("cart");
    return cart ? JSON.parse(cart) : [];
  };

  const saveLocalCart = (cart) => {
    if (typeof window === "undefined") return;
    localStorage.setItem("cart", JSON.stringify(cart));
  };

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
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

  // ---------- Fetch product ----------
  useEffect(() => {
    const fetchProductData = async () => {
      try {
        setIsLoading(true);
        const productResponse = await fetch(`/api/products/${params.id}`);
        if (!productResponse.ok) throw new Error("Failed to fetch product");
        const productData = await productResponse.json();
        if (!productData.success)
          throw new Error(productData.message || "Product not found");

        const foundProduct = productData.data;
        setProduct(foundProduct);

        const allProductsResponse = await fetch("/api/products");
        if (allProductsResponse.ok) {
          const allProductsData = await allProductsResponse.json();
          let allProducts = [];
          if (allProductsData.success && Array.isArray(allProductsData.data)) {
            allProducts = allProductsData.data;
          }
          const related = allProducts
            .filter(
              (p) =>
                p.category === foundProduct.category &&
                p.id !== foundProduct.id
            )
            .slice(0, 4);
          setRelatedProducts(related);
        }

        try {
          const reviewsResponse = await fetch(
            `/api/reviews?productId=${params.id}`
          );
          if (reviewsResponse.ok) {
            const reviewsData = await reviewsResponse.json();
            if (reviewsData.success && reviewsData.data) {
              setReviews(reviewsData.data);
            } else setReviews([]);
          } else setReviews([]);
        } catch (err) {
          setReviews([]);
          console.error("Failed to fetch reviews:", err);
        }

        setIsLoading(false);
      } catch (err) {
        setError(err.message);
        setIsLoading(false);
      }
    };
    fetchProductData();
  }, [params.id]);

  // ---------- Entrance animations ----------
  useEffect(() => {
    if (isLoading || !product) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from("[data-breadcrumb]", { y: 20, opacity: 0, duration: 0.6 })
        .from(
          "[data-gallery]",
          { y: 40, opacity: 0, duration: 0.9 },
          "-=0.3"
        )
        .from(
          "[data-info] > *",
          { y: 30, opacity: 0, duration: 0.7, stagger: 0.08 },
          "-=0.6"
        );
    });
    return () => ctx.revert();
  }, [isLoading, product]);

  // ---------- Stars renderer ----------
  const renderStars = (
    rating,
    interactive = false,
    onChange = null,
    size = "normal"
  ) => {
    const starSize = size === "small" ? "w-3.5 h-3.5" : "w-4 h-4";
    return (
      <div className="flex items-center">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`${starSize} ${
              i < rating
                ? "fill-amber-400 text-amber-400"
                : "text-stone-300"
            } ${interactive ? "cursor-pointer hover:scale-110 transition-transform" : ""}`}
            onClick={() => interactive && onChange && onChange(i + 1)}
          />
        ))}
      </div>
    );
  };

  // ---------- Cart handlers (preserved) ----------
  const handleAddToCart = async () => {
    if (!product || product.stock === 0) return;
    setIsAddingToCart(true);
    try {
      const userId = getUserId();
      const productId = product._id || product.id;
      const localCart = getLocalCart();
      const existingItemIndex = localCart.findIndex(
        (item) => item.productId === productId
      );
      if (existingItemIndex > -1) {
        localCart[existingItemIndex].quantity += quantity;
      } else {
        localCart.push({
          productId,
          quantity,
          addedAt: new Date().toISOString(),
        });
      }
      saveLocalCart(localCart);

      if (userId) {
        try {
          const response = await fetch("/api/cart", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId, productId, quantity }),
          });
          if (!response.ok) console.error("Failed to sync cart with server");
        } catch (err) {
          console.error("Error syncing cart:", err);
        }
      }
      showNotification(`${product.name} added to cart!`, "success");
    } catch (err) {
      console.error("Error adding to cart:", err);
      showNotification("Failed to add to cart", "error");
    } finally {
      setIsAddingToCart(false);
    }
    fbq("track", "AddToCart", {
      content_name: product.name,
      content_ids: [product.id],
      content_type: "product",
      value: product.price,
      currency: "BDT",
    });
  };

  const handleBuyNow = async () => {
    if (!product || product.stock === 0) return;
    setIsBuyingNow(true);
    try {
      const userId = getUserId();
      const productId = product._id || product.id;
      const localCart = [
        { productId, quantity, addedAt: new Date().toISOString() },
      ];
      saveLocalCart(localCart);

      if (userId) {
        try {
          await fetch("/api/cart", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId, productId, quantity }),
          });
        } catch (err) {
          console.error("Error syncing cart:", err);
        }
      }
      router.push("/manage-add-to-cart");
    } catch (err) {
      console.error("Error in buy now:", err);
      showNotification("Failed to process", "error");
    } finally {
      setIsBuyingNow(false);
    }
  };

  const handleAddRelatedToCart = async (e, relatedProduct) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const userId = getUserId();
      const productId = relatedProduct._id || relatedProduct.id;
      const localCart = getLocalCart();
      const existingItemIndex = localCart.findIndex(
        (item) => item.productId === productId
      );
      if (existingItemIndex > -1) {
        localCart[existingItemIndex].quantity += 1;
      } else {
        localCart.push({
          productId,
          quantity: 1,
          addedAt: new Date().toISOString(),
        });
      }
      saveLocalCart(localCart);

      if (userId) {
        try {
          await fetch("/api/cart", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId, productId, quantity: 1 }),
          });
        } catch (err) {
          console.error("Error syncing cart:", err);
        }
      }
      showNotification(`${relatedProduct.name} added to cart!`, "success");
    } catch (err) {
      console.error("Error adding to cart:", err);
      showNotification("Failed to add to cart", "error");
    }
  };

  // ---------- Image zoom ----------
  const handleImageZoom = (e) => {
    if (!imageRef.current) return;
    const { left, top, width, height } =
      imageRef.current.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomPosition({ x, y });
  };

  const toggleWishlist = () => {
    setIsWishlist(!isWishlist);
    showNotification(isWishlist ? "Removed from wishlist" : "Added to wishlist");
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
          profileImage: file,
          profileImagePreview: reader.result,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    setIsSubmittingReview(true);
    setTimeout(() => {
      const newReview = {
        id: reviews.length + 1,
        name: reviewForm.name,
        profileImage: reviewForm.profileImagePreview,
        rating: reviewForm.rating,
        title: reviewForm.title,
        comment: reviewForm.comment,
        date: new Date().toISOString().split("T")[0],
        verified: false,
      };
      setReviews((prev) => [newReview, ...prev]);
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
      setIsSubmittingReview(false);
      showNotification("Thank you for your review!");
    }, 1000);
  };

  // ---------- Loading / error states ----------
  if (isLoading) return <ProductSkeleton />;

  if (error) {
    return (
      <div className="bg-stone-50 min-h-screen flex items-center justify-center px-4">
        <div className="text-center py-12 px-6">
          <p className="text-rose-700 font-medium mb-4">Error: {error}</p>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 px-6 py-3 bg-amber-500 text-stone-900 text-xs font-semibold uppercase tracking-widest hover:bg-amber-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  // ---------- Computed ----------
  const productImages = [
    product.imageUrl ||
      `https://picsum.photos/seed/${product.id}-main/800/800.jpg`,
    `https://picsum.photos/seed/${product.id}-alt1/800/800.jpg`,
    `https://picsum.photos/seed/${product.id}-alt2/800/800.jpg`,
    `https://picsum.photos/seed/${product.id}-alt3/800/800.jpg`,
  ];

  const formatPrice = (val) =>
    typeof val === "string" ? parseFloat(val).toFixed(2) : (val || 0).toFixed(2);

  const avgRating =
    reviews.length > 0
      ? (
          reviews.reduce((sum, review) => sum + review.rating, 0) /
          reviews.length
        ).toFixed(1)
      : "0.0";

  return (
    <div className="bg-stone-50 min-h-screen">
      {/* ====== NOTIFICATION TOAST ====== */}
      {notification && (
        <div
          className={`fixed top-20 right-4 z-[90] px-5 py-3 shadow-2xl transition-all duration-300 ${
            notification.type === "error"
              ? "bg-rose-600"
              : "bg-[#0c0904] border border-amber-700/40"
          } text-white text-sm`}
        >
          <span className="text-amber-300">✓ </span>
          {notification.message}
        </div>
      )}

      {/* ====== DARK GOLD BREADCRUMB BAR ====== */}
      <div className="bg-[#0c0904] pt-20 md:pt-24">
        <nav
          data-breadcrumb
          className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4"
        >
          <ol className="flex items-center gap-2 text-[10px] md:text-[11px] uppercase tracking-[0.2em] md:tracking-[0.25em] text-amber-300/60 overflow-hidden">
            <li>
              <Link href="/" className="hover:text-amber-200 transition-colors">
                Home
              </Link>
            </li>
            <li className="text-amber-300/30">/</li>
            <li>
              <Link
                href="/products"
                className="hover:text-amber-200 transition-colors"
              >
                Products
              </Link>
            </li>
            <li className="text-amber-300/30">/</li>
            <li className="text-amber-200 truncate">{product.name}</li>
          </ol>
        </nav>
      </div>

      {/* ====== MAIN PRODUCT SECTION ====== */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 md:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16">
          {/* ===== IMAGE GALLERY ===== */}
          <div data-gallery ref={galleryRef} className="space-y-4">
            <div
              className="relative overflow-hidden bg-stone-100 aspect-square border border-stone-200 cursor-zoom-in"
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
                        transform: `scale(2)`,
                        transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%`,
                      }
                    : undefined
                }
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority
              />

              {/* Discount badge — gold */}
              {product.discount > 0 && (
                <div className="absolute top-4 left-4 z-20 bg-amber-500 text-stone-900 text-[10px] font-bold px-3 py-1.5 uppercase tracking-wider shadow-md">
                  -{product.discount}% Off
                </div>
              )}

              {/* Action buttons — top right */}
              <div className="absolute top-4 right-4 z-20 flex flex-col gap-2">
                <button
                  onClick={toggleWishlist}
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
                  onClick={() => showNotification("Link copied to clipboard")}
                  className="flex h-10 w-10 items-center justify-center bg-white/95 backdrop-blur-sm border border-stone-200 hover:bg-stone-900 hover:text-white transition-colors"
                  aria-label="Share"
                >
                  <Share2 className="h-4 w-4" />
                </button>
              </div>

              {/* Zoom hint */}
              <div className="absolute bottom-4 right-4 z-20 flex items-center gap-2 bg-stone-900/80 backdrop-blur-sm text-white text-[10px] uppercase tracking-widest px-3 py-1.5">
                <ZoomIn className="h-3 w-3" />
                Hover to Zoom
              </div>
            </div>

            {/* Thumbnails */}
            <div className="flex gap-2 overflow-x-auto pb-2">
              {productImages.map((img, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`relative overflow-hidden flex-shrink-0 w-16 h-16 md:w-20 md:h-20 border-2 transition-colors ${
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
                  />
                </button>
              ))}
            </div>

            {/* Trust badges — below gallery */}
            <div className="hidden lg:grid grid-cols-3 gap-3 pt-6 border-t border-stone-200">
              {[
                { icon: Truck, title: "Free Shipping", desc: "On orders over ৳2,000" },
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
          <div data-info ref={infoRef} className="space-y-6 md:space-y-7">
            <div>
              <p className="text-[11px] uppercase tracking-[0.25em] text-amber-700 font-medium mb-2">
                {product.brand || "Generic"}
              </p>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-semibold text-stone-900 leading-[1.05] tracking-tight">
                {product.name}
              </h1>
            </div>

            {/* Rating row */}
            <div className="flex items-center gap-4 pb-5 border-b border-stone-200">
              <div className="flex items-center">{renderStars(product.rating || 0)}</div>
              <div className="text-xs text-stone-600">
                <span className="font-semibold text-stone-900">
                  {product.rating || 0}
                </span>{" "}
                / 5
              </div>
              <div className="text-xs text-stone-500">
                ({reviews.length} {reviews.length === 1 ? "review" : "reviews"})
              </div>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="text-3xl md:text-4xl font-semibold text-stone-900">
                ৳{formatPrice(product.finalPrice || product.price)}
              </span>
              {product.discount > 0 && (
                <>
                  <span className="text-lg text-stone-400 line-through">
                    ৳{formatPrice(product.price)}
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-wider text-amber-700 bg-amber-50 px-2 py-1">
                    Save ৳
                    {formatPrice(product.price - product.finalPrice)}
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
                    — {product.stock} units available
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
                <p className="text-[11px] uppercase tracking-[0.25em] text-stone-500 mb-3">
                  Select Size
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      className="min-w-[3rem] px-4 py-2.5 border border-stone-300 text-xs font-medium uppercase tracking-wider text-stone-700 hover:border-stone-900 hover:bg-stone-900 hover:text-white transition-colors"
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
                <p className="text-[11px] uppercase tracking-[0.25em] text-stone-500 mb-3">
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

            {/* Quantity + CTAs */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-4">
                <span className="text-[11px] uppercase tracking-[0.25em] text-stone-500">
                  Quantity
                </span>
                <div className="flex items-center border border-stone-300">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-2.5 hover:bg-stone-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    disabled={quantity <= 1}
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="px-5 py-2.5 text-sm font-semibold tabular-nums min-w-[3rem] text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={() =>
                      setQuantity(Math.min(product.stock, quantity + 1))
                    }
                    className="p-2.5 hover:bg-stone-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    disabled={quantity >= product.stock}
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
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
            </div>

            {/* Key Features */}
            {product.features && product.features.length > 0 && (
              <div className="pt-4 border-t border-stone-200">
                <p className="text-[11px] uppercase tracking-[0.25em] text-amber-700 mb-4">
                  Key Features
                </p>
                <ul className="space-y-2.5">
                  {product.features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <Check className="h-4 w-4 text-amber-600 flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-stone-700">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Mobile trust badges */}
            <div className="lg:hidden grid grid-cols-3 gap-3 pt-6 border-t border-stone-200">
              {[
                { icon: Truck, title: "Free Shipping", desc: "৳2,000+" },
                { icon: RefreshCw, title: "Easy Returns", desc: "7 days" },
                { icon: Package, title: "Secure Pack", desc: "Damage-free" },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <div key={t.title} className="flex flex-col items-center text-center">
                    <div className="flex h-9 w-9 items-center justify-center bg-amber-50 text-amber-700 mb-1.5">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h4 className="text-[10px] font-semibold text-stone-900 uppercase tracking-wider">
                      {t.title}
                    </h4>
                    <p className="text-[9px] text-stone-500">{t.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ====== TABS SECTION ====== */}
        <div ref={tabsRef} className="mt-16 md:mt-24">
          {/* Tab nav */}
          <div className="border-b border-stone-200">
            <nav className="flex gap-6 md:gap-10 overflow-x-auto">
              {["description", "specifications", "ingredients", "reviews"].map(
                (tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`relative py-4 text-[11px] md:text-xs font-semibold uppercase tracking-[0.2em] whitespace-nowrap transition-colors ${
                      activeTab === tab
                        ? "text-stone-900"
                        : "text-stone-400 hover:text-stone-700"
                    }`}
                  >
                    {tab}
                    {tab === "reviews" && reviews.length > 0 && (
                      <span className="ml-1.5 text-amber-700">({reviews.length})</span>
                    )}
                    {activeTab === tab && (
                      <span className="absolute -bottom-px left-0 right-0 h-0.5 bg-amber-500" />
                    )}
                  </button>
                )
              )}
            </nav>
          </div>

          {/* Tab content */}
          <div className="py-8 md:py-12">
            {activeTab === "description" && (
              <div className="max-w-3xl space-y-4">
                <p className="text-base text-stone-700 leading-relaxed">
                  {product.description}
                </p>
                <p className="text-base text-stone-700 leading-relaxed">
                  This product is perfect for those looking for high-quality{" "}
                  {product.category?.toLowerCase()} that delivers exceptional
                  results. Crafted with care and curated for our customers, it
                  represents the standard of quality MR Imperial stands for.
                </p>
              </div>
            )}

            {activeTab === "specifications" && (
              <div className="bg-white border border-stone-200 p-6 md:p-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-0">
                  {[
                    { label: "Brand", value: product.brand },
                    { label: "Category", value: product.category, capitalize: true },
                    { label: "Color", value: product.color || "N/A" },
                    { label: "Volume", value: product.volume || "N/A" },
                    { label: "Skin Type", value: product.skinType || "All skin types" },
                    { label: "Stock", value: `${product.stock} units` },
                  ].map((spec, i, arr) => (
                    <div
                      key={spec.label}
                      className={`flex justify-between py-4 border-b border-stone-100 ${
                        i >= arr.length - 2 && arr.length > 4 ? "md:border-b-0" : ""
                      }`}
                    >
                      <span className="text-xs uppercase tracking-widest text-stone-500">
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
              </div>
            )}

            {activeTab === "ingredients" && (
              <div className="bg-white border border-stone-200 p-6 md:p-10 max-w-3xl">
                <p className="text-[11px] uppercase tracking-[0.25em] text-amber-700 mb-3">
                  Full Ingredient List
                </p>
                <p className="text-base text-stone-700 leading-relaxed">
                  {product.ingredients && product.ingredients.length > 0
                    ? product.ingredients.join(", ")
                    : "No ingredient information available for this product."}
                </p>
              </div>
            )}

            {activeTab === "reviews" && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-12">
                {/* Summary */}
                <div className="lg:col-span-1">
                  <div className="bg-[#0c0904] p-8 text-center relative overflow-hidden">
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
                      <div className="text-5xl font-semibold text-amber-400 tabular-nums mb-3">
                        {avgRating}
                      </div>
                      <div className="flex justify-center mb-3">
                        {reviews.length > 0
                          ? renderStars(
                              reviews.reduce(
                                (sum, review) => sum + review.rating,
                                0
                              ) / reviews.length
                            )
                          : renderStars(0)}
                      </div>
                      <p className="text-xs uppercase tracking-widest text-amber-100/60">
                        Based on {reviews.length}{" "}
                        {reviews.length === 1 ? "review" : "reviews"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Reviews + form */}
                <div className="lg:col-span-2 space-y-8">
                  <div className="bg-white border border-stone-200 p-6 md:p-8">
                    <p className="text-[11px] uppercase tracking-[0.25em] text-amber-700 mb-4">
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
                            className="w-full px-3 py-2.5 bg-stone-50 border border-stone-200 focus:outline-none focus:border-amber-500 focus:bg-white text-sm transition-colors"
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
                            className="w-full px-3 py-2.5 bg-stone-50 border border-stone-200 focus:outline-none focus:border-amber-500 focus:bg-white text-sm transition-colors"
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
                          className="w-full px-3 py-2.5 bg-stone-50 border border-stone-200 focus:outline-none focus:border-amber-500 focus:bg-white text-sm transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-widest text-stone-500 mb-2">
                          Review
                        </label>
                        <textarea
                          name="comment"
                          rows="4"
                          value={reviewForm.comment}
                          onChange={handleReviewFormChange}
                          required
                          className="w-full px-3 py-2.5 bg-stone-50 border border-stone-200 focus:outline-none focus:border-amber-500 focus:bg-white text-sm transition-colors resize-none"
                        ></textarea>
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
                  <div className="space-y-4">
                    {reviews.length === 0 ? (
                      <div className="bg-white border border-dashed border-stone-300 p-10 text-center">
                        <p className="text-sm text-stone-500">
                          No reviews yet. Be the first to share your experience.
                        </p>
                      </div>
                    ) : (
                      reviews.map((review) => (
                        <div
                          key={review.id}
                          className="bg-white border border-stone-200 p-6"
                        >
                          <div className="flex items-start gap-4">
                            <Image
                              src={
                                review.profileImage || "/placeholder-avatar.png"
                              }
                              alt={review.name}
                              width={44}
                              height={44}
                              className="w-11 h-11 rounded-full object-cover flex-shrink-0 border border-stone-200"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between mb-1.5 gap-3">
                                <h4 className="text-sm font-semibold text-stone-900 truncate">
                                  {review.name}
                                </h4>
                                <span className="text-[10px] uppercase tracking-widest text-stone-400 flex-shrink-0">
                                  {review.date}
                                </span>
                              </div>
                              <div className="mb-2">
                                {renderStars(review.rating, false, null, "small")}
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
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ====== RELATED PRODUCTS ====== */}
        {relatedProducts.length > 0 && (
          <div ref={relatedRef} className="mt-20 md:mt-28">
            <div className="flex items-end justify-between mb-8 md:mb-10 border-b border-stone-200 pb-5">
              <div>
                <p className="text-[11px] uppercase tracking-[0.25em] text-amber-700 mb-2">
                  You May Also Like
                </p>
                <h2 className="text-2xl md:text-4xl font-semibold uppercase tracking-tight text-stone-900">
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
                  key={rp._id || rp.id}
                  product={rp}
                  onAddToCart={(p) => handleAddRelatedToCart({ preventDefault: () => {}, stopPropagation: () => {} }, p)}
                  index={i}
                />
              ))}
            </div>

            <Link
              href={`/products?category=${encodeURIComponent(
                product.category?.toLowerCase() || ""
              )}`}
              className="mt-6 inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-amber-700 sm:hidden"
            >
              View All in {product.category}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetails;