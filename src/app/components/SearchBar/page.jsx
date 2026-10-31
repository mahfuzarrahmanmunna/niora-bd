"use client";
import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { FaSearch, FaTimes, FaSpinner } from "react-icons/fa";
import Image from "next/image";
import Link from "next/link";
import { useProductCatalog } from "../../hooks/useProductCatalog";
import { buildProductSlug } from "../../../lib/slug";

const SearchBar = ({
  placeholder = "Search products...",
  className = "",
  onLinkClick,
}) => {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const {
    data: products = [],
    isLoading,
    error,
  } = useProductCatalog();

  const searchContainerRef = useRef(null);

  useEffect(() => {
    if (error) {
      console.error("Error fetching products for search:", error);
    }
  }, [error]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleInputChange = (e) => {
    const value = e.target.value;
    setQuery(value);

    if (value.trim() === "") {
      setFilteredProducts([]);
      setShowSuggestions(false);
      return;
    }

    const searchTerm = value.toLowerCase();
    const filtered = products.filter((product) => {
      const name = (product.name || "").toLowerCase();
      const brand = (product.brand || "").toLowerCase();
      const category = (product.category || "").toLowerCase();
      return (
        name.includes(searchTerm) ||
        brand.includes(searchTerm) ||
        category.includes(searchTerm)
      );
    });

    setFilteredProducts(filtered.slice(0, 5));
    setShowSuggestions(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      setShowSuggestions(false);
      if (onLinkClick) onLinkClick();
      router.push(`/search?q=${encodeURIComponent(query)}`);
    }
  };

  const formatPrice = (price) => {
    const num = typeof price === "string" ? parseFloat(price) : price;
    return isNaN(num) ? "0.00" : num.toFixed(2);
  };

  return (
    <div className={`relative w-full ${className}`} ref={searchContainerRef}>
      <form onSubmit={handleSubmit} className="relative">
        <input
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={() => query.trim() && setShowSuggestions(true)}
          placeholder={placeholder}
          className="w-full rounded-full border border-stone-200 bg-stone-100/70 py-2.5 pl-10 pr-9 text-sm text-stone-800 outline-none transition-all duration-200 placeholder:text-stone-400 focus:border-stone-900 focus:bg-white focus:ring-2 focus:ring-stone-900/10"
        />
        <button
          type="submit"
          className="absolute inset-y-0 left-0 flex items-center pl-3.5"
          aria-label="Search"
        >
          {isLoading ? (
            <FaSpinner className="h-4 w-4 animate-spin text-stone-400" />
          ) : (
            <FaSearch className="h-4 w-4 text-stone-400" />
          )}
        </button>
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setFilteredProducts([]);
              setShowSuggestions(false);
            }}
            className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-stone-400 transition-colors hover:text-stone-700"
            aria-label="Clear search"
          >
            <FaTimes className="h-4 w-4" />
          </button>
        )}
      </form>

      {/* Suggestions */}
      {showSuggestions && (
        <div className="absolute inset-x-0 top-full z-50 mt-2 max-h-80 w-full overflow-y-auto rounded-xl border border-stone-200 bg-white shadow-xl shadow-stone-900/10 duration-150 animate-in fade-in zoom-in-95">
          {filteredProducts.length > 0 ? (
            <ul className="py-1.5">
              {filteredProducts.map((product) => {
                const productHref = `/product/${buildProductSlug(product)}`;
                return (
                  <li key={product._id}>
                    <Link
                      href={productHref}
                      className="flex items-center px-3 py-2.5 transition-colors hover:bg-stone-50"
                      onClick={() => {
                        setShowSuggestions(false);
                        if (onLinkClick) onLinkClick();
                      }}
                    >
                      <div className="relative mr-3 h-11 w-11 flex-shrink-0 overflow-hidden rounded-lg bg-stone-100">
                        <Image
                          src={
                            (product.images && product.images[0]) ||
                            (product.imageUrls && product.imageUrls[0]) ||
                            product.imageUrl ||
                            "https://placehold.co/100x100/png?text=No+Img"
                          }
                          alt={product.name}
                          fill
                          sizes="44px"
                          className="object-cover"
                          unoptimized={true}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-stone-900">
                          {product.name}
                        </p>
                        <p className="mt-0.5 text-xs uppercase tracking-wider text-stone-400">
                          {product.brand}
                        </p>
                      </div>
                      <p className="ml-3 flex-shrink-0 text-sm font-semibold text-rose-700">
                        ৳{formatPrice(product.finalPrice || product.price)}
                      </p>
                    </Link>
                  </li>
                );
              })}
              <li className="border-t border-stone-100">
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    handleSubmit(e);
                  }}
                  className="w-full px-4 py-3 text-center text-sm font-semibold text-stone-900 transition-colors hover:bg-stone-50 hover:text-rose-700"
                >
                  View all results for &ldquo;{query}&rdquo;
                </button>
              </li>
            </ul>
          ) : (
            <div className="px-4 py-8 text-center">
              <p className="text-sm font-medium text-stone-700">No products found</p>
              <p className="mt-1 text-xs text-stone-400">
                Try a different keyword, brand, or category
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;