"use client";
import { createContext, useContext, useState, useEffect, useCallback } from "react";

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [cartTotal, setCartTotal] = useState(0);
  const [isCartOpen, setIsCartOpen] = useState(false); // ← drawer state

  // ---------- Load cart from localStorage on mount ----------
  useEffect(() => {
    try {
      const saved = localStorage.getItem("cart");
      if (saved) {
        const parsed = JSON.parse(saved);
        setCart(parsed);
      }
    } catch (err) {
      console.error("Failed to load cart:", err);
    }
  }, []);

  // ---------- Persist cart ----------
  useEffect(() => {
    if (typeof window === "undefined") return;
    localStorage.setItem("cart", JSON.stringify(cart));

    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const total = cart.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    setCartCount(count);
    setCartTotal(total);
  }, [cart]);

  // ---------- Sync with API (best-effort, non-blocking) ----------
  const syncWithApi = useCallback(async (productId, quantity, action = "add") => {
    try {
      const userId =
        localStorage.getItem("userId") ||
        localStorage.getItem("guestUserId") ||
        "guest-user";
      await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, productId, quantity, action }),
      });
    } catch (err) {
      console.error("Cart sync error:", err);
    }
  }, []);

  // ---------- addToCart (auto-opens drawer) ----------
  const addToCart = useCallback(
    async (product, quantity = 1) => {
      const productId = product._id || product.id;
      const itemPrice = product.finalPrice || product.price || 0;
      const imageUrl =
        product.images?.[0] ||
        product.imageUrls?.[0] ||
        product.imageUrl ||
        "";

      setCart((prev) => {
        const existing = prev.find((item) => item.productId === productId);
        if (existing) {
          return prev.map((item) =>
            item.productId === productId
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        }
        return [
          ...prev,
          {
            productId,
            name: product.name,
            price: itemPrice,
            image: imageUrl,
            brand: product.brand || "",
            quantity,
            addedAt: new Date().toISOString(),
          },
        ];
      });

      // Auto-open the drawer when an item is added
      setIsCartOpen(true);

      // Best-effort API sync (don't block the UI)
      syncWithApi(productId, quantity, "add");
    },
    [syncWithApi]
  );

  // ---------- updateQuantity ----------
  const updateQuantity = useCallback((productId, quantity) => {
    if (quantity < 1) return;
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, quantity } : item
      )
    );
  }, []);

  // ---------- removeFromCart ----------
  const removeFromCart = useCallback((productId) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  // ---------- clearCart ----------
  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  // ---------- Drawer controls ----------
  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);
  const toggleCart = useCallback(() => setIsCartOpen((p) => !p), []);

  return (
    <CartContext.Provider
      value={{
        cart,
        cartCount,
        cartTotal,
        isCartOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        openCart,
        closeCart,
        toggleCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
};