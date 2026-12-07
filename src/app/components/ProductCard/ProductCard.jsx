"use client";
import Image from "next/image";
import Link from "next/link";
import { ShoppingBag, Star } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useOrderNow } from "@/lib/useOrderNow";
import { fbq } from "@/lib/fpixel";
import { productHref, productImage, productName, productPrice, taka } from "@/lib/product";

export default function ProductCard({ product, index = 0 }) {
  const { addToCart } = useCart();
  const orderNow = useOrderNow();

  const image = productImage(product);
  const name = productName(product);
  const price = productPrice(product);
  const soldOut = Number(product.stock) === 0;

  const handleAdd = () => {
    addToCart(product, 1);
    fbq("track", "AddToCart", {
      content_name: product.name,
      content_ids: [product._id || product.id],
      content_type: "product",
      value: price,
      currency: "BDT",
    });
  };

  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative aspect-square overflow-hidden rounded-3xl bg-stone-200">
        {image && (
          <Image
            src={image}
            alt=""
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
            priority={index < 2}
            unoptimized={image.includes("ibb.co")}
          />
        )}
        {product.discount > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-ink">
            {product.discount}% off
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-1 pt-4">
        <div className="flex items-center justify-between gap-2 text-sm text-stone-500">
          <span className="truncate">{product.brand}</span>
          {product.rating > 0 && (
            <span className="flex items-center gap-1 text-stone-700">
              <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
              {product.rating}
            </span>
          )}
        </div>
        <h3 className="mt-1 line-clamp-2 text-[15px] font-medium leading-snug text-stone-900 sm:text-base">
          {/* The stretched link makes the whole card clickable */}
          <Link href={productHref(product)} className="after:absolute after:inset-0 after:rounded-3xl">
            {name}
          </Link>
        </h3>
        <p className="mb-4 mt-2 flex flex-wrap items-baseline gap-x-2">
          <span className="text-lg font-semibold text-ink">{taka(price)}</span>
          {product.discount > 0 && <s className="text-sm text-stone-500">{taka(product.price)}</s>}
        </p>

        <div className="relative z-10 mt-auto flex gap-2">
          <button
            type="button"
            disabled={soldOut}
            onClick={() => orderNow(product)}
            className="flex-1 bg-ink px-3 py-3 text-sm font-semibold text-white transition-colors hover:bg-amber-800 disabled:bg-stone-300 disabled:text-stone-600"
          >
            {soldOut ? "Sold out" : "Order now"}
          </button>
          {!soldOut && (
            <button
              type="button"
              onClick={handleAdd}
              aria-label={`Add ${name} to cart`}
              className="border border-stone-300 px-3 py-3 text-stone-800 transition-colors hover:border-ink hover:text-ink"
            >
              <ShoppingBag className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
