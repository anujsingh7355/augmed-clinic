"use client";

import React, { useMemo, useState } from "react";
import { Search, SlidersHorizontal, Info } from "lucide-react";
import { PHARMACY_CATEGORIES } from "@/lib/clinic-utils";
import { ProductCard, type ProductCardData } from "./ProductCard";

export function PharmacyCatalogClient({
  products,
  initialCategory = "All",
  onlineSalesEnabled,
  clinicPhone,
}: {
  products: ProductCardData[];
  initialCategory?: string;
  onlineSalesEnabled: boolean;
  clinicPhone: string;
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(initialCategory || "All");
  const [sort, setSort] = useState("featured");

  const categories = ["All", ...PHARMACY_CATEGORIES];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.brand.toLowerCase().includes(q) &&
        !p.category.toLowerCase().includes(q) &&
        !p.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sort === "price_asc") {
      return [...list].sort(
        (a, b) => (a.price ?? Number.MAX_SAFE_INTEGER) - (b.price ?? Number.MAX_SAFE_INTEGER)
      );
    }
    if (sort === "price_desc") {
      return [...list].sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
    }
    if (sort === "name") {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [products, category, search, sort]);

  return (
    <div className="space-y-6">
      {!onlineSalesEnabled && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div>
            <p className="font-bold">
              Online Checkout Temporarily Disabled — Pharmacist Enquiry Mode
            </p>
            <p className="mt-0.5 text-xs">
              Online purchases are paused by the clinic administrator. You can
              browse our product catalogue and submit an enquiry or call{" "}
              <strong>{clinicPhone}</strong> to check availability with our
              pharmacist.
            </p>
          </div>
        </div>
      )}

      {/* Search & Sort Bar */}
      <div className="card-surface flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-brand-slate" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search medicines, wellness items, brands..."
            className="w-full rounded-xl border border-brand-sand bg-brand-beige/40 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-orange-500 focus:bg-white"
          />
        </div>

        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-brand-slate" />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort products"
            className="rounded-xl border border-brand-sand bg-white px-3.5 py-2.5 text-xs font-semibold outline-none focus:border-orange-500"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="name">Name: A to Z</option>
          </select>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              category === cat
                ? "bg-orange-600 text-white shadow-sm"
                : "border border-brand-sand bg-white text-brand-charcoal hover:bg-brand-beige"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="card-surface p-10 text-center text-sm text-brand-slate">
          No matching healthcare products found. Try clearing your search or
          choosing another category.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onlineSalesEnabled={onlineSalesEnabled}
            />
          ))}
        </div>
      )}
    </div>
  );
}
