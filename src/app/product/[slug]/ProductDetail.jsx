"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Banknote, ChevronRight, Maximize2, Minus, Phone, Plus, Share2, ShoppingBag, Truck } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { useCart } from "@/app/context/CartContext";
import ProductCard from "@/app/components/ProductCard/ProductCard";
import { useOrderNow } from "@/lib/useOrderNow";
import { whatsappLink } from "@/lib/contact";
import { categoryHref, departmentOf } from "@/lib/departments";
import { fbq } from "@/lib/fpixel";
import { productName, productPrice, taka } from "@/lib/product";
import FullscreenImageViewer from "./FullscreenImageViewer";
import ProductTabs from "./ProductTabs";
import { Stars } from "./Reviews";

const pushDataLayer = (event) => {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ ecommerce: null });
  window.dataLayer.push(event);
};

export default function ProductDetail({ product, related, reviews: initialReviews }) {
  const { addToCart } = useCart();
  const orderNow = useOrderNow();

  const [reviews, setReviews] = useState(initialReviews);
  const [imageIndex, setImageIndex] = useState(0);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [tab, setTab] = useState("description");
  const [copied, setCopied] = useState(false);

  const images = product.imageUrls?.length ? product.imageUrls : ["/globe.svg"];
  const name = productName(product);
  const price = productPrice(product);
  const stock = Number(product.stock) || 0;
  const soldOut = stock === 0;
  const onSale = product.discount > 0 && Number(product.price) > price;
  const inside = Number(product.shipping?.insideDhaka) || 0;
  const outside = Number(product.shipping?.outsideDhaka) || 0;

  // The page ships with the first few reviews; load the rest.
  useEffect(() => {
    fetch(`/api/reviews?productId=${product._id}`)
      .then((res) => res.json())
      .then((data) => data.success && setReviews(data.data))
      .catch(() => {});
  }, [product._id]);

  useEffect(() => {
    pushDataLayer({
      event: "view_item",
      ecommerce: {
        currency: "BDT",
        value: price,
        items: [
          {
            item_id: product._id,
            item_name: product.name,
            item_brand: product.brand || "",
            item_category: product.category || "",
            price,
            quantity: 1,
          },
        ],
      },
    });
    fbq("track", "ViewContent", {
      content_ids: [product._id],
      content_name: product.name,
      content_type: "product",
      content_category: product.category,
      value: price,
      currency: "BDT",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product._id]);

  const handleAdd = () => {
    addToCart(product, quantity);
    fbq("track", "AddToCart", {
      content_name: product.name,
      content_ids: [product._id],
      content_type: "product",
      value: price * quantity,
      currency: "BDT",
    });
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: name, url: window.location.href });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    } catch {
      // The visitor closed the share sheet.
    }
  };

  const showReviews = () => {
    setTab("reviews");
    document.getElementById("details")?.scrollIntoView({ behavior: "smooth" });
  };

  const whatsapp = whatsappLink(`Hello! I want to order: ${name} (${taka(price)})`);

  return (
    <div className="min-h-screen bg-stone-50 pb-28 md:pb-20">
      <FullscreenImageViewer
        images={images}
        initialIndex={imageIndex}
        isOpen={viewerOpen}
        onClose={() => setViewerOpen(false)}
        productName={name}
      />

      <div className="bg-night pt-16 md:pt-[108px]">
        <nav aria-label="Breadcrumb" className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-4 text-sm text-white/65 sm:px-6 lg:px-8">
          <Link href="/" className="hover:text-white">Home</Link>
          <ChevronRight className="h-4 w-4 flex-shrink-0" />
          <Link href={categoryHref(departmentOf(product.category))} className="whitespace-nowrap hover:text-white">{departmentOf(product.category)}</Link>
          <ChevronRight className="h-4 w-4 flex-shrink-0" />
          <span className="truncate text-white">{name}</span>
        </nav>
      </div>

      <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 md:pt-10 lg:px-8">
        <div className="grid gap-7 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
          {/* Gallery */}
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => setViewerOpen(true)}
              aria-label="View image full screen"
              className="relative block aspect-square w-full overflow-hidden rounded-3xl bg-stone-200"
            >
              <Image
                src={images[imageIndex]}
                alt={name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
                unoptimized={images[imageIndex].includes("ibb.co")}
              />
              {onSale && (
                <span className="absolute left-4 top-4 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-ink">
                  {product.discount}% off
                </span>
              )}
              <span className="absolute bottom-4 right-4 flex h-11 w-11 items-center justify-center rounded-full bg-white text-stone-800">
                <Maximize2 className="h-5 w-5" />
              </span>
            </button>
            {images.length > 1 && (
              <div className="mt-3 flex gap-3 overflow-x-auto p-1">
                {images.map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setImageIndex(i)}
                    aria-label={`Show image ${i + 1}`}
                    aria-pressed={i === imageIndex}
                    className={`relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-2xl ring-2 transition-shadow md:h-20 md:w-20 ${
                      i === imageIndex ? "ring-ink" : "ring-transparent hover:ring-stone-300"
                    }`}
                  >
                    <Image src={src} alt="" fill sizes="80px" className="object-cover" unoptimized={src.includes("ibb.co")} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Buy box */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="flex items-start justify-between gap-4">
              <p className="pt-2 text-stone-500">{product.brand}</p>
              <button type="button" onClick={handleShare} className="flex items-center gap-2 px-3 py-2 text-sm text-stone-600 hover:text-ink">
                <Share2 className="h-4 w-4" /> {copied ? "Link copied" : "Share"}
              </button>
            </div>
            <h1 className="mt-1 text-3xl leading-tight text-stone-900 md:text-[2.6rem]">{name}</h1>

            {reviews.length > 0 && (
              <button type="button" onClick={showReviews} className="mt-3 flex items-center gap-2 text-sm text-stone-600 hover:text-ink">
                <Stars value={reviews.reduce((sum, r) => sum + Number(r.rating), 0) / reviews.length} />
                {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
              </button>
            )}

            <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-4xl font-semibold text-ink">{taka(price)}</span>
              {onSale && (
                <>
                  <s className="text-xl text-stone-500">{taka(product.price)}</s>
                  <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-800">
                    Save {taka(product.price - price)}
                  </span>
                </>
              )}
            </div>

            <div className="mt-6 flex items-center gap-5">
              <div className="flex items-center rounded-full border border-stone-300 bg-white">
                <button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity(quantity - 1)} className="flex h-12 w-12 items-center justify-center rounded-full disabled:opacity-30">
                  <Minus className="h-4 w-4" />
                </button>
                <span aria-live="polite" className="w-8 text-center text-lg font-semibold tabular-nums">{quantity}</span>
                <button type="button" aria-label="Increase quantity" disabled={quantity >= stock} onClick={() => setQuantity(quantity + 1)} className="flex h-12 w-12 items-center justify-center rounded-full disabled:opacity-30">
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <span className={`font-medium ${soldOut ? "text-rose-700" : "text-ink"}`}>
                {soldOut ? "Sold out" : "In stock"}
              </span>
            </div>

            <div className="mt-6 hidden gap-3 md:grid">
              <button
                type="button"
                disabled={soldOut}
                onClick={() => orderNow(product, quantity)}
                className="bg-ink px-6 py-[1.125rem] text-lg font-semibold text-white transition-colors hover:bg-amber-800 disabled:bg-stone-300 disabled:text-stone-600"
              >
                {soldOut ? "Sold out" : "Order now"}
              </button>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={soldOut}
                  onClick={handleAdd}
                  className="flex items-center justify-center gap-2 border border-stone-400 px-4 py-3.5 font-semibold transition-colors hover:border-ink hover:text-ink disabled:opacity-40"
                >
                  <ShoppingBag className="h-5 w-5" /> Add to cart
                </button>
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 border border-[#1fa855] px-4 py-3.5 font-semibold text-[#147a3c] transition-colors hover:bg-[#1fa855]/10"
                >
                  <FaWhatsapp className="h-5 w-5" /> WhatsApp
                </a>
              </div>
            </div>

            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 flex items-center justify-center gap-2 border border-[#1fa855] px-4 py-3.5 font-semibold text-[#147a3c] md:hidden"
            >
              <FaWhatsapp className="h-5 w-5" /> Order on WhatsApp
            </a>

            <ul className="mt-6 divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white px-5">
              <li className="flex items-center gap-4 py-4">
                <Banknote className="h-5 w-5 flex-shrink-0 text-amber-700" />
                <span><b className="font-semibold">Cash on delivery.</b> Pay when it arrives.</span>
              </li>
              <li className="flex items-center gap-4 py-4">
                <Truck className="h-5 w-5 flex-shrink-0 text-amber-700" />
                <span>
                  <b className="font-semibold">Delivery in 5–7 days.</b> Dhaka {inside ? taka(inside) : "free"}, outside{" "}
                  {outside ? taka(outside) : "free"}.
                </span>
              </li>
              <li>
                <a href="tel:+8801348286448" className="flex items-center gap-4 py-4 hover:text-ink">
                  <Phone className="h-5 w-5 flex-shrink-0 text-amber-700" />
                  <span><b className="font-semibold">Questions?</b> Call +880 1348-286448</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <ProductTabs
          product={product}
          reviews={reviews}
          onReviewAdded={(review) => setReviews((prev) => [review, ...prev])}
          active={tab}
          onChange={setTab}
        />

        {related.length > 0 && (
          <section className="mt-16 md:mt-24">
            <h2 className="mb-8 text-3xl text-stone-900 md:text-4xl">You may also like</h2>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4">
              {related.map((p, i) => (
                <ProductCard key={p._id} product={p} index={i + 2} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Mobile order bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-stone-200 bg-white px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 md:hidden">
        <button
          type="button"
          disabled={soldOut}
          onClick={handleAdd}
          aria-label="Add to cart"
          className="border border-stone-400 px-4 py-3.5 disabled:opacity-40"
        >
          <ShoppingBag className="h-6 w-6" />
        </button>
        <button
          type="button"
          disabled={soldOut}
          onClick={() => orderNow(product, quantity)}
          className="flex flex-1 items-center justify-between bg-ink px-5 py-4 font-semibold text-white disabled:bg-stone-300 disabled:text-stone-600"
        >
          <span>{soldOut ? "Sold out" : "Order now"}</span>
          <span className="tabular-nums">{taka(price * quantity)}</span>
        </button>
      </div>
    </div>
  );
}
