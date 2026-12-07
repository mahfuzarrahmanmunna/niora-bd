"use client";
import { useState } from "react";
import Link from "next/link";
import { DEPARTMENT_NAMES, departmentOf } from "@/lib/departments";
import ProductCard from "../ProductCard/ProductCard";

export default function Collection({ products }) {
  const [category, setCategory] = useState("All");
  const categories = ["All", ...DEPARTMENT_NAMES.filter((name) => products.some((p) => departmentOf(p.category) === name))];
  const shown = category === "All" ? products : products.filter((p) => departmentOf(p.category) === category);

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-24 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5 md:mb-12">
        <h2 className="text-4xl text-stone-900 md:text-5xl">Trending now</h2>
        {categories.length > 2 && (
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                aria-pressed={c === category}
                className={`rounded-full border px-5 py-2.5 text-sm font-medium transition-colors ${
                  c === category ? "border-ink bg-ink text-white" : "border-stone-300 text-stone-700 hover:border-ink"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        )}
      </div>

      {shown.length ? (
        <div className={`grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 ${shown.length > 3 ? "xl:grid-cols-4" : ""}`}>
          {shown.map((product, i) => (
            <ProductCard key={product._id} product={product} index={i + 2} />
          ))}
        </div>
      ) : (
        <p className="py-10 text-stone-600">New items are on the way. Please check back soon.</p>
      )}

      <div className="mt-12 text-center">
        <Link href="/all-products" className="inline-block border border-stone-400 px-8 py-3.5 font-semibold text-stone-900 transition-colors hover:border-ink hover:bg-ink hover:text-white">
          See all products
        </Link>
      </div>
    </section>
  );
}
