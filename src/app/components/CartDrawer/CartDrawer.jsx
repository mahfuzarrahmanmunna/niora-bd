"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  Truck,
  Shield,
  Lock,
  ChevronRight,
} from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useRouter } from "next/navigation";

const FREE_SHIPPING_THRESHOLD = 2000; // ৳2,000

// Flat shipping rates by zone. Adjust to match your actual courier rates.
const SHIPPING_RATES = {
  inside: 60,
  outside: 120,
};

const CartDrawer = () => {
  const {
    cart,
    cartCount,
    cartTotal,
    isCartOpen,
    updateQuantity,
    removeFromCart,
    clearCart,
    closeCart,
  } = useCart();

  const router = useRouter();
  const drawerRef = useRef(null);
  const [shippingLocation, setShippingLocation] = useState("inside");

  // Body scroll lock when open
  useEffect(() => {
    if (isCartOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isCartOpen]);

  // Escape key to close
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") closeCart();
    };
    if (isCartOpen) {
      window.addEventListener("keydown", handleEsc);
      return () => window.removeEventListener("keydown", handleEsc);
    }
  }, [isCartOpen, closeCart]);

  // Free shipping progress
  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - cartTotal
  );
  const shippingProgress = Math.min(
    100,
    (cartTotal / FREE_SHIPPING_THRESHOLD) * 100
  );

  const formatPrice = (val) =>
    typeof val === "string" ? parseFloat(val).toFixed(2) : (val || 0).toFixed(2);

  // ---- Derived shipping cost (reactive to selection + free-shipping threshold) ----
  const baseShippingCost = SHIPPING_RATES[shippingLocation] ?? SHIPPING_RATES.inside;
  const shippingCost = cartTotal >= FREE_SHIPPING_THRESHOLD ? 0 : baseShippingCost;
  const grandTotal = cartTotal + shippingCost;

  // ---- Checkout handler — builds pendingOrder + redirects to /payment ----
  const handleCheckout = () => {
    if (cart.length === 0) return;

    const orderDetails = {
      items: cart.map((item) => ({
        productId: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        imageUrl: item.image || "",
      })),
      totalPrice: grandTotal,
      shippingCost,
      shippingLocation,
      createdAt: new Date().toISOString(),
    };

    localStorage.setItem("pendingOrder", JSON.stringify(orderDetails));
    closeCart();
    router.push("/payment");
  };

  const handleViewFullCart = () => {
    closeCart();
    router.push("/manage-add-to-cart");
  };

  return (
    <>
      {/* ===== Backdrop ===== */}
      <div
        className={`fixed inset-0 z-[80] bg-stone-950/70 backdrop-blur-sm transition-opacity duration-300 ${
          isCartOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* ===== Drawer ===== */}
      <aside
        ref={drawerRef}
        className={`fixed right-0 top-0 z-[90] flex h-full w-full max-w-md transform flex-col bg-[#0c0904] shadow-2xl transition-transform duration-400 ease-out ${
          isCartOpen ? "translate-x-0" : "translate-x-full"
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
      >
        {/* Layered gold glow background */}
        <div
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              "radial-gradient(circle at 20% 0%, rgba(217, 168, 79, 0.12), transparent 50%), radial-gradient(circle at 80% 100%, rgba(180, 130, 50, 0.08), transparent 55%)",
          }}
        />

        {/* ===== Header ===== */}
        <div className="relative z-10 flex items-center justify-between border-b border-amber-900/30 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center bg-amber-500/10 border border-amber-500/30">
              <ShoppingBag className="h-4 w-4 text-amber-400" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-amber-300/60">
                Your Cart
              </p>
              <h2 className="text-base font-semibold text-white">
                {cartCount} {cartCount === 1 ? "Item" : "Items"}
              </h2>
            </div>
          </div>
          <button
            onClick={closeCart}
            className="flex h-9 w-9 items-center justify-center rounded-full text-amber-100/70 hover:bg-amber-400/10 hover:text-amber-300 transition-colors"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* ===== Free shipping progress (only when items exist) ===== */}
        {cart.length > 0 && (
          <div className="relative z-10 border-b border-amber-900/20 px-6 py-4">
            {remainingForFreeShipping > 0 ? (
              <p className="text-[11px] text-amber-100/70 mb-2">
                Add{" "}
                <span className="font-semibold text-amber-300">
                  ৳{formatPrice(remainingForFreeShipping)}
                </span>{" "}
                more for{" "}
                <span className="font-semibold text-amber-300">free shipping</span>
              </p>
            ) : (
              <p className="text-[11px] text-amber-300 mb-2 flex items-center gap-2">
                <Truck className="h-3.5 w-3.5" />
                <span className="font-semibold uppercase tracking-wider">
                  You've unlocked free shipping!
                </span>
              </p>
            )}
            <div className="h-1 bg-amber-900/30 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all duration-500"
                style={{ width: `${shippingProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* ===== Body ===== */}
        <div className="relative z-10 flex-1 overflow-y-auto">
          {cart.length === 0 ? (
            /* Empty state */
            <div className="flex h-full flex-col items-center justify-center px-6 py-12 text-center">
              <div className="w-20 h-20 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-6">
                <ShoppingBag className="h-9 w-9 text-amber-400/60" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">
                Your cart is empty
              </h3>
              <p className="text-sm text-amber-100/50 mb-8 max-w-xs">
                Looks like you haven't added anything yet. Let's find something
                you'll love.
              </p>
              <button
                onClick={() => {
                  closeCart();
                  router.push("/all-products");
                }}
                className="group inline-flex items-center gap-2 px-6 py-3 bg-amber-500 text-stone-900 text-xs font-semibold uppercase tracking-[0.2em] hover:bg-amber-400 transition-colors"
              >
                Start Shopping
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          ) : (
            /* Items list */
            <div className="divide-y divide-amber-900/20">
              {cart.map((item) => (
                <div
                  key={item.productId}
                  className="flex gap-4 px-6 py-4 hover:bg-amber-400/[0.03] transition-colors"
                >
                  {/* Image */}
                  <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden bg-amber-900/10 border border-amber-900/30">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover"
                        sizes="80px"
                        unoptimized={item.image.includes("ibb.co")}
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <ShoppingBag className="h-6 w-6 text-amber-700/40" />
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0 flex flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        {item.brand && (
                          <p className="text-[9px] uppercase tracking-[0.2em] text-amber-400/70 mb-0.5 truncate">
                            {item.brand}
                          </p>
                        )}
                        <h4 className="text-sm font-medium text-amber-50 line-clamp-2 leading-snug">
                          {item.name}
                        </h4>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.productId)}
                        className="flex-shrink-0 text-amber-100/40 hover:text-rose-400 transition-colors p-1"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="flex items-end justify-between mt-auto pt-2">
                      {/* Quantity stepper */}
                      <div className="flex items-center border border-amber-900/40">
                        <button
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity - 1)
                          }
                          disabled={item.quantity <= 1}
                          className="flex h-7 w-7 items-center justify-center text-amber-200/70 hover:bg-amber-400/10 hover:text-amber-300 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-3 text-xs font-semibold text-white tabular-nums min-w-[2rem] text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity + 1)
                          }
                          className="flex h-7 w-7 items-center justify-center text-amber-200/70 hover:bg-amber-400/10 hover:text-amber-300 transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      {/* Price */}
                      <div className="text-right">
                        <p className="text-sm font-semibold text-amber-50 tabular-nums">
                          ৳{formatPrice(item.price * item.quantity)}
                        </p>
                        {item.quantity > 1 && (
                          <p className="text-[10px] text-amber-100/40 tabular-nums">
                            ৳{formatPrice(item.price)} each
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {/* Clear all */}
              <div className="px-6 py-4">
                <button
                  onClick={clearCart}
                  className="text-[10px] uppercase tracking-[0.2em] text-amber-100/40 hover:text-rose-400 transition-colors"
                >
                  Clear all items
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ===== Sticky Footer (only when items exist) ===== */}
        {cart.length > 0 && (
          <div className="relative z-10 border-t border-amber-900/30 bg-[#080603]">
            {/* Trust badges */}
            <div className="flex items-center justify-around px-6 py-3 border-b border-amber-900/20">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-amber-100/50">
                <Shield className="h-3 w-3 text-amber-500/70" />
                Secure
              </div>
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-amber-100/50">
                <Lock className="h-3 w-3 text-amber-500/70" />
                Encrypted
              </div>
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-amber-100/50">
                <Truck className="h-3 w-3 text-amber-500/70" />
                Fast Delivery
              </div>
            </div>

            {/* Delivery area selector */}
            <div className="px-6 py-3 border-b border-amber-900/20 space-y-2">
              <p className="text-[10px] uppercase tracking-[0.25em] text-amber-100/60">
                Delivery Area
              </p>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer text-xs text-amber-100/80">
                  <input
                    type="radio"
                    name="cart-shipping-location"
                    value="inside"
                    checked={shippingLocation === "inside"}
                    onChange={(e) => setShippingLocation(e.target.value)}
                    className="accent-amber-500"
                  />
                  Inside Dhaka (৳{SHIPPING_RATES.inside})
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-xs text-amber-100/80">
                  <input
                    type="radio"
                    name="cart-shipping-location"
                    value="outside"
                    checked={shippingLocation === "outside"}
                    onChange={(e) => setShippingLocation(e.target.value)}
                    className="accent-amber-500"
                  />
                  Outside Dhaka (৳{SHIPPING_RATES.outside})
                </label>
              </div>
            </div>

            {/* Totals — now reactive to the selected shipping location */}
            <div className="px-6 py-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-amber-100/70">Subtotal</span>
                <span className="text-amber-50 font-medium tabular-nums">
                  ৳{formatPrice(cartTotal)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-amber-100/70">Shipping</span>
                <span className="text-amber-300 font-medium tabular-nums text-xs">
                  {shippingCost === 0 ? (
                    <span className="uppercase tracking-wider">Free</span>
                  ) : (
                    `৳${formatPrice(shippingCost)}`
                  )}
                </span>
              </div>
              <div className="flex justify-between items-baseline pt-3 border-t border-amber-900/30">
                <span className="text-[11px] uppercase tracking-[0.2em] font-semibold text-amber-100">
                  Total
                </span>
                <span className="text-2xl font-semibold text-amber-50 tabular-nums">
                  ৳{formatPrice(grandTotal)}
                </span>
              </div>
            </div>

            {/* CTAs */}
            <div className="px-6 pb-6 space-y-2">
              <button
                onClick={handleCheckout}
                className="group w-full inline-flex items-center justify-center gap-3 px-6 py-4 bg-amber-500 text-stone-900 text-xs font-semibold uppercase tracking-[0.2em] hover:bg-amber-400 transition-colors"
              >
                <Lock className="h-4 w-4" />
                Secure Checkout
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
              <button
                onClick={handleViewFullCart}
                className="group w-full inline-flex items-center justify-center gap-2 px-6 py-3 border border-amber-700/40 text-amber-100 text-[11px] font-semibold uppercase tracking-[0.2em] hover:border-amber-400 hover:text-amber-300 transition-colors"
              >
                View Full Cart
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={closeCart}
                className="w-full text-center text-[10px] uppercase tracking-[0.2em] text-amber-100/40 hover:text-amber-100/70 transition-colors pt-2"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};

export default CartDrawer;