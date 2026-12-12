"use client";

import React, { useEffect, useState } from "react";
import { Archive, Plus, Save, Upload } from "lucide-react";
import { PHARMACY_CATEGORIES, formatINR } from "@/lib/clinic-utils";

interface ProductAdmin {
  id: string;
  name: string;
  brand: string;
  category: string;
  description: string;
  packSize: string;
  price: number | null;
  stockQuantity: number;
  reorderThreshold: number;
  inStock: boolean;
  requiresPrescription: boolean;
  isFeatured: boolean;
  isDemo: boolean;
  isPublished: boolean;
  isArchived: boolean;
  imageUrl?: string | null;
}

export function AdminProductsTab() {
  const [products, setProducts] = useState<ProductAdmin[]>([]);
  const [showArchived, setShowArchived] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState<string>(PHARMACY_CATEGORIES[0]);
  const [packSize, setPackSize] = useState("");
  const [price, setPrice] = useState("");
  const [stockQuantity, setStockQuantity] = useState("20");
  const [reorderThreshold, setReorderThreshold] = useState("8");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("/images/cat-wellness.svg");
  const [inStock, setInStock] = useState(true);
  const [requiresPrescription, setRequiresPrescription] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isDemo, setIsDemo] = useState(false);

  async function loadProducts(archived = showArchived) {
    const res = await fetch(`/api/admin/products?archived=${archived}`);
    if (res.ok) {
      const data = await res.json();
      setProducts(data.products || []);
    }
  }

  useEffect(() => {
    loadProducts(showArchived);
  }, [showArchived]);

  function startEdit(p: ProductAdmin) {
    setEditingId(p.id);
    setName(p.name);
    setBrand(p.brand);
    setCategory(p.category);
    setPackSize(p.packSize);
    setPrice(p.price === null ? "" : String(p.price));
    setStockQuantity(String(p.stockQuantity));
    setReorderThreshold(String(p.reorderThreshold));
    setDescription(p.description);
    setImageUrl(p.imageUrl || "/images/cat-wellness.svg");
    setInStock(p.inStock);
    setRequiresPrescription(p.requiresPrescription);
    setIsFeatured(p.isFeatured);
    setIsDemo(p.isDemo);
  }

  function resetForm() {
    setEditingId(null);
    setName("");
    setBrand("");
    setCategory(PHARMACY_CATEGORIES[0]);
    setPackSize("");
    setPrice("");
    setStockQuantity("20");
    setReorderThreshold("8");
    setDescription("");
    setImageUrl("/images/cat-wellness.svg");
    setInStock(true);
    setRequiresPrescription(false);
    setIsFeatured(false);
    setIsDemo(false);
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.url) {
      setImageUrl(data.url);
      setMessage("Product image uploaded.");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    const payload = {
      name,
      brand,
      category,
      packSize,
      price: price.trim() === "" ? null : Number(price),
      stockQuantity: Number(stockQuantity),
      reorderThreshold: Number(reorderThreshold),
      description,
      imageUrl,
      inStock,
      requiresPrescription,
      isFeatured,
      isDemo,
    };

    const res = await fetch(
      editingId ? `/api/admin/products/${editingId}` : "/api/admin/products",
      {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    if (res.ok) {
      setMessage(editingId ? "Product updated." : "Product created.");
      resetForm();
      await loadProducts();
    }
  }

  async function toggleArchive(p: ProductAdmin) {
    await fetch(`/api/admin/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        isArchived: !p.isArchived,
        isPublished: p.isArchived,
      }),
    });
    await loadProducts();
  }

  async function toggleStock(p: ProductAdmin) {
    await fetch(`/api/admin/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ inStock: !p.inStock }),
    });
    await loadProducts();
  }

  return (
    <div className="space-y-5">
      {message && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          {message}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-brand-charcoal">
              Pharmacy Catalogue ({products.length})
            </h2>
            <label className="flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={showArchived}
                onChange={(e) => setShowArchived(e.target.checked)}
              />
              Show Archived
            </label>
          </div>

          <div className="space-y-3">
            {products.map((p) => (
              <div
                key={p.id}
                className="card-surface flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={p.imageUrl || "/images/cat-wellness.svg"}
                    alt={p.name}
                    className="h-14 w-16 rounded-xl bg-brand-beige object-cover"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm font-extrabold text-brand-charcoal">
                        {p.name}
                      </span>
                      {p.isDemo && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                          Demo
                        </span>
                      )}
                      {p.requiresPrescription && (
                        <span className="rounded-full bg-brand-charcoal px-2 py-0.5 text-[10px] font-bold text-orange-200">
                          Rx
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-brand-slate">
                      {p.brand} • {p.category} • {p.packSize} •{" "}
                      <strong>{formatINR(p.price)}</strong>
                    </p>
                    <p className="text-[11px] text-brand-slate">
                      Stock: {p.stockQuantity} (Reorder ≤ {p.reorderThreshold}) •{" "}
                      <span
                        className={
                          p.inStock ? "text-emerald-700 font-bold" : "text-red-600 font-bold"
                        }
                      >
                        {p.inStock ? "In Stock" : "Out of Stock"}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => startEdit(p)}
                    className="btn-secondary py-1.5 px-3 text-xs"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleStock(p)}
                    className="rounded-xl border border-brand-sand px-2.5 py-1.5 text-xs font-bold hover:bg-brand-beige"
                  >
                    {p.inStock ? "Mark Out" : "Mark In"}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleArchive(p)}
                    className="inline-flex items-center gap-1 rounded-xl border border-brand-sand px-2.5 py-1.5 text-xs font-bold text-slate-600 hover:bg-red-50 hover:text-red-700"
                  >
                    <Archive className="h-3.5 w-3.5" />
                    {p.isArchived ? "Restore" : "Archive"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Add / Edit Product Form */}
        <form
          onSubmit={handleSubmit}
          className="card-surface h-fit space-y-3 p-5 lg:col-span-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-brand-charcoal">
              {editingId ? "Edit Product" : "Add Pharmacy Product"}
            </h3>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-semibold text-orange-600 hover:underline"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Product Name *"
            className="w-full rounded-xl border border-brand-sand px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="Brand *"
              className="rounded-xl border border-brand-sand px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              value={packSize}
              onChange={(e) => setPackSize(e.target.value)}
              placeholder="Pack Size (e.g. 100 ml) *"
              className="rounded-xl border border-brand-sand px-3 py-2 text-sm"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border border-brand-sand px-3 py-2 text-sm"
          >
            {PHARMACY_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[11px] font-bold text-brand-slate">
                Price (INR)
              </label>
              <input
                type="number"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="Optional"
                className="w-full rounded-xl border border-brand-sand px-2.5 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-brand-slate">
                Stock Qty
              </label>
              <input
                type="number"
                required
                value={stockQuantity}
                onChange={(e) => setStockQuantity(e.target.value)}
                className="w-full rounded-xl border border-brand-sand px-2.5 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-brand-slate">
                Reorder Min
              </label>
              <input
                type="number"
                required
                value={reorderThreshold}
                onChange={(e) => setReorderThreshold(e.target.value)}
                className="w-full rounded-xl border border-brand-sand px-2.5 py-2 text-xs"
              />
            </div>
          </div>

          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Product description *"
            className="w-full rounded-xl border border-brand-sand px-3 py-2 text-sm"
          />

          <div className="flex gap-2">
            <input
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Image URL"
              className="flex-1 rounded-xl border border-brand-sand px-3 py-2 text-xs"
            />
            <label className="btn-secondary cursor-pointer py-2 px-3 text-xs">
              <Upload className="h-3.5 w-3.5" />
              Upload
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={inStock}
                onChange={(e) => setInStock(e.target.checked)}
              />
              In Stock
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
              />
              Featured on Home
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={requiresPrescription}
                onChange={(e) => setRequiresPrescription(e.target.checked)}
              />
              Rx Required
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={isDemo}
                onChange={(e) => setIsDemo(e.target.checked)}
              />
              Mark as Demo Item
            </label>
          </div>

          <button type="submit" className="btn-primary w-full text-xs">
            {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {editingId ? "Save Product" : "Add Product"}
          </button>
        </form>
      </div>
    </div>
  );
}
