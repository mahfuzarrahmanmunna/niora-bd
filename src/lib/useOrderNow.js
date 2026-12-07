"use client";
import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { productImage, productPrice } from "./product";

// "Order now": take one product straight to /payment, leaving the cart alone.
// The customer picks the delivery area there, using the product's own rates.
export function useOrderNow() {
  const router = useRouter();
  return useCallback(
    (product, quantity = 1) => {
      const price = productPrice(product);
      const shippingRates = {
        inside: Number(product.shipping?.insideDhaka) || 0,
        outside: Number(product.shipping?.outsideDhaka) || 0,
      };
      localStorage.setItem(
        "pendingOrder",
        JSON.stringify({
          items: [{ productId: product._id || product.id, name: product.name, price, quantity, imageUrl: productImage(product) }],
          totalPrice: price * quantity + shippingRates.inside,
          shippingCost: shippingRates.inside,
          shippingLocation: "inside",
          shippingRates,
          createdAt: new Date().toISOString(),
        })
      );
      router.push("/payment");
    },
    [router]
  );
}
