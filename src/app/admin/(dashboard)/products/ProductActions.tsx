"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { CATEGORIES, getCategory } from "@/lib/categories";
import {
  GROUND_COFFEE_CATEGORY,
  BREWING_EQUIPMENT_CATALOG,
  ROAST_LEVELS,
  parseWeightOptions,
  parseEquipmentOptions,
  parseRoastLevels,
  type WeightOption,
} from "@/lib/productOptions";
import { INSTANT_PREMIX_CATEGORY, parseInstantPremixOptions, createInitialVariants, createEmptyVariant, type ProductType, type InstantPremixVariant } from "@/lib/instantPremixOptions";
import { InstantPremixConfiguration } from "./InstantPremixConfiguration";

interface DbProduct {
  id: number;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  category: string;
  price: number;
  regularPrice: number | null;
  images: string;
  tags: string;
  notes: string;
  weight: string | null;
  weightOptions: string | null;
  brewingEquipmentOptions: string | null;
  options: string | null | undefined;
  roast: string | null;
  blend: string | null;
  inStock: number | boolean;
  featured: number | boolean;
  visible: number | boolean;
  comingSoon: number | boolean;
  ean: string | null;
}

interface ProductFormData {
  name: string;
  slug: string;
  category: string;
  price: string;
  regularPrice: string;
  shortDescription: string;
  description: string;
  weight: string;
  // One or more roast levels (e.g. ["Medium", "Dark"]).
  roast: string[];
  blend: string;
  ean: string;
  notes: string;
  tags: string;
  inStock: boolean;
  featured: boolean;
  visible: boolean;
  // Shown in the shop as upcoming and not purchasable yet.
  comingSoon: boolean;
  images: string[];
  // Ground-coffee selectable options. Weight options use string prices in the
  // form for easy editing; brewing equipment is a selected subset of the catalog.
  weightOptions: Array<{ label: string; price: string }>;
  brewingEquipmentOptions: string[];
  // Instant premix options: product type and variants.
  instantPremixProductType: ProductType | null;
  instantPremixVariants: InstantPremixVariant[];
}

const EMPTY_FORM: ProductFormData = {
  name: "", slug: "", category: CATEGORIES[0]?.slug ?? "", price: "", regularPrice: "",
  shortDescription: "", description: "", weight: "", roast: [], blend: "", ean: "",
  notes: "", tags: "", inStock: true, featured: false, visible: true, comingSoon: false, images: [],
  // New products default to offering all brewing equipment.
  weightOptions: [], brewingEquipmentOptions: [...BREWING_EQUIPMENT_CATALOG],
  // Instant premix defaults.
  instantPremixProductType: null, instantPremixVariants: [],
};

function toForm(p: DbProduct): ProductFormData {
  const instantPremix = parseInstantPremixOptions(p.options);
  return {
    name: p.name, slug: p.slug, category: p.category,
    price: String(p.price), regularPrice: p.regularPrice ? String(p.regularPrice) : "",
    shortDescription: p.shortDescription, description: p.description,
    weight: p.weight ?? "", roast: parseRoastLevels(p.roast), blend: p.blend ?? "", ean: p.ean ?? "",
    notes: (JSON.parse(p.notes || "[]") as string[]).join(", "),
    tags: (JSON.parse(p.tags || "[]") as string[]).join(", "),
    inStock: Boolean(p.inStock), featured: Boolean(p.featured), visible: Boolean(p.visible), comingSoon: Boolean(p.comingSoon),
    images: JSON.parse(p.images || "[]") as string[],
    weightOptions: parseWeightOptions(p.weightOptions).map((w) => ({ label: w.label, price: String(w.price) })),
    // Keep only catalog values; if none stored yet, default to all.
    brewingEquipmentOptions: (() => {
      const stored = parseEquipmentOptions(p.brewingEquipmentOptions).filter((e) =>
        (BREWING_EQUIPMENT_CATALOG as readonly string[]).includes(e)
      );
      return stored.length > 0 ? stored : [...BREWING_EQUIPMENT_CATALOG];
    })(),
    instantPremixProductType: instantPremix.productType,
    instantPremixVariants: instantPremix.variants,
  };
}

function slugify(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function splitComma(s: string) {
  return s.split(",").map((x) => x.trim()).filter(Boolean);
}

// ── Image Upload Area ─────────────────────────────────────────────────────────

function ImageUploader({ images, onChange }: { images: string[]; onChange: (imgs: string[]) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    setUploadError("");
    const newUrls: string[] = [];
    for (const file of Array.from(files)) {
      const fd = new FormData();
      fd.append("file", file);
      try {
        const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
        if (res.ok) {
          const data = await res.json();
          newUrls.push(data.url);
        } else {
          const data = await res.json().catch(() => ({}));
          setUploadError(data.error ?? "Upload failed.");
        }
      } catch {
        setUploadError("Upload failed. Check your connection and try again.");
      }
    }
    if (newUrls.length) onChange([...images, ...newUrls]);
    setUploading(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  function remove(idx: number) {
    onChange(images.filter((_, i) => i !== idx));
  }

  function move(from: number, to: number) {
    const next = [...images];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-2">
        {images.map((url, i) => (
          <div key={url + i} className="relative w-16 h-16 group">
            <Image src={url} alt="" fill className="object-cover rounded border border-gray-700" sizes="64px" />
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-1 rounded transition-opacity">
              {i > 0 && (
                <button type="button" onClick={() => move(i, i - 1)} className="text-white text-xs px-1 hover:text-amber-400" title="Move left">←</button>
              )}
              <button type="button" onClick={() => remove(i)} className="text-red-400 text-xs hover:text-red-300" title="Remove">✕</button>
              {i < images.length - 1 && (
                <button type="button" onClick={() => move(i, i + 1)} className="text-white text-xs px-1 hover:text-amber-400" title="Move right">→</button>
              )}
            </div>
            {i === 0 && (
              <span className="absolute bottom-0 left-0 right-0 text-center text-[9px] bg-amber-600 text-white rounded-b">main</span>
            )}
          </div>
        ))}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="w-16 h-16 border border-dashed border-gray-600 rounded flex flex-col items-center justify-center text-gray-400 hover:border-amber-500 hover:text-amber-400 transition-colors text-xs disabled:opacity-50"
        >
          {uploading ? "..." : <><span className="text-xl leading-none">+</span><span>upload</span></>}
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      {uploadError && <p className="text-red-400 text-xs mb-1">{uploadError}</p>}
      <p className="text-gray-500 text-xs">First image is the main product image. Drag order with ← → arrows.</p>
    </div>
  );
}

// ── Product Form Modal ────────────────────────────────────────────────────────

function ProductModal({
  initial, onClose, editId,
}: {
  initial: ProductFormData;
  onClose: () => void;
  editId?: number;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [form, setForm] = useState<ProductFormData>(() => {
    // Check URL for category parameter on new products
    const urlCategory = !editId ? searchParams.get("category") : null;
    const category = urlCategory || initial.category || CATEGORIES[0]?.slug || "";
    return {
      ...initial,
      category,
    };
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Field-visibility flags come from the selected category. Unknown categories
  // fall back to showing everything.
  const activeCat = getCategory(form.category);
  const show = {
    weight: activeCat ? activeCat.showWeight : true,
    roast: activeCat ? activeCat.showRoast : true,
    blend: activeCat ? activeCat.showBlend : true,
    notes: activeCat ? activeCat.showNotes : true,
  };
  // Selectable options are only configurable for ground coffee.
  const isGroundCoffee = form.category === GROUND_COFFEE_CATEGORY;
  // Instant premix options are only configurable for instant premix category.
  const isInstantPremix = form.category === INSTANT_PREMIX_CATEGORY;

  function addWeightRow() {
    setForm((f) => ({ ...f, weightOptions: [...f.weightOptions, { label: "", price: "" }] }));
  }
  function updateWeightRow(idx: number, key: "label" | "price", value: string) {
    setForm((f) => ({
      ...f,
      weightOptions: f.weightOptions.map((w, i) => (i === idx ? { ...w, [key]: value } : w)),
    }));
  }
  function removeWeightRow(idx: number) {
    setForm((f) => ({ ...f, weightOptions: f.weightOptions.filter((_, i) => i !== idx) }));
  }
  function toggleRoast(value: string) {
    setForm((f) => ({
      ...f,
      roast: f.roast.includes(value)
        ? f.roast.filter((r) => r !== value)
        : [...f.roast, value],
    }));
  }
  function toggleEquipment(value: string) {
    setForm((f) => ({
      ...f,
      brewingEquipmentOptions: f.brewingEquipmentOptions.includes(value)
        ? f.brewingEquipmentOptions.filter((e) => e !== value)
        : [...f.brewingEquipmentOptions, value],
    }));
  }
  function setAllEquipment(all: boolean) {
    setForm((f) => ({ ...f, brewingEquipmentOptions: all ? [...BREWING_EQUIPMENT_CATALOG] : [] }));
  }

  function setInstantPremixProductType(type: ProductType | null) {
    setForm((f) => ({
      ...f,
      instantPremixProductType: type,
      instantPremixVariants: type ? createInitialVariants(type) : [],
    }));
  }

  function updateInstantPremixVariant(index: number, field: keyof InstantPremixVariant, value: string | number | null) {
    setForm((f) => ({
      ...f,
      instantPremixVariants: f.instantPremixVariants.map((v, i) =>
        i === index ? { ...v, [field]: value } : v
      ),
    }));
  }

  function addInstantPremixVariant() {
    setForm((f) => ({
      ...f,
      instantPremixVariants: [...f.instantPremixVariants, createEmptyVariant()],
    }));
  }

  function removeInstantPremixVariant(index: number) {
    setForm((f) => ({
      ...f,
      instantPremixVariants: f.instantPremixVariants.filter((_, i) => i !== index),
    }));
  }

  function set<K extends keyof ProductFormData>(field: K, value: ProductFormData[K]) {
    setForm((f) => {
      const next = { ...f, [field]: value };
      if (field === "name" && !editId) next.slug = slugify(value as string);
      if (field === "category" && value !== INSTANT_PREMIX_CATEGORY) {
        next.instantPremixProductType = null;
        next.instantPremixVariants = [];
      }
      return next;
    });
  }

  async function save() {
    if (!form.name || !form.price) { setError("Name and price are required."); return; }

    // Normalize + validate ground-coffee weight options.
    let weightOptions: WeightOption[] = [];
    if (isGroundCoffee) {
      const rows = form.weightOptions
        .map((w) => ({ label: w.label.trim(), price: Number(w.price) }))
        .filter((w) => w.label !== "" || w.price);
      for (const w of rows) {
        if (!w.label || !Number.isFinite(w.price) || w.price < 0) {
          setError("Each weight option needs a label and a valid price.");
          return;
        }
      }
      weightOptions = rows;
    }
    // Preserve catalog order and keep only valid catalog values.
    const brewingEquipmentOptions = isGroundCoffee
      ? BREWING_EQUIPMENT_CATALOG.filter((e) => form.brewingEquipmentOptions.includes(e))
      : [];

    // Validate instant premix options.
    let options: Record<string, unknown> | null = null;
    if (isInstantPremix) {
      if (!form.instantPremixProductType) {
        setError("Please select a product type for Instant Premix.");
        return;
      }
      if (form.instantPremixVariants.length === 0) {
        setError("Please add at least one variant for Instant Premix.");
        return;
      }
      for (let i = 0; i < form.instantPremixVariants.length; i++) {
        const v = form.instantPremixVariants[i];
        if (!v.name || !Number.isFinite(v.sellingPrice) || v.sellingPrice < 0) {
          setError(`Variant ${i + 1} needs a name and a valid selling price.`);
          return;
        }
      }
      options = {
        productType: form.instantPremixProductType,
        variants: form.instantPremixVariants,
      };
    }

    setSaving(true);
    setError("");

    const payload = {
      ...form,
      price: Number(form.price),
      regularPrice: form.regularPrice ? Number(form.regularPrice) : null,
      // Clear fields the selected category does not use so stale coffee data
      // doesn't linger on e.g. merchandise products.
      weight: show.weight ? form.weight : "",
      roast: show.roast ? form.roast : [],
      blend: show.blend ? form.blend : "",
      notes: splitComma(show.notes ? form.notes : ""),
      tags: splitComma(form.tags),
      ean: form.ean.trim() || null,
      weightOptions,
      brewingEquipmentOptions,
      options,
    };

    const url = editId ? `/api/admin/products/${editId}` : "/api/admin/products";
    const method = editId ? "PATCH" : "POST";
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });

    if (res.ok) {
      router.refresh();
      onClose();
    } else {
      let errorMessage = "Failed to save.";
      try {
        const text = await res.text();
        if (text) {
          const data = JSON.parse(text);
          errorMessage = data.error ?? errorMessage;
        } else {
          errorMessage = `Server error (${res.status}): ${res.statusText}`;
        }
      } catch {
        errorMessage = `Server error (${res.status}): ${res.statusText}`;
      }
      setError(errorMessage);
    }
    setSaving(false);
  }

  const inputCls = "w-full bg-gray-800 border border-gray-700 text-gray-200 text-sm px-3 py-2 rounded focus:outline-none focus:border-amber-500";
  const labelCls = "block text-gray-400 text-xs uppercase tracking-wider mb-1";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-gray-900 border border-gray-700 rounded w-full max-w-2xl max-h-[90dvh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
          <h2 className="text-white font-semibold">{editId ? "Edit Product" : "New Product"}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-white">✕</button>
        </div>

        <div className="px-6 py-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Name *</label>
              <input className={inputCls} value={form.name} onChange={(e) => set("name", e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Slug</label>
              <input className={inputCls} value={form.slug} onChange={(e) => set("slug", e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className={labelCls}>Category *</label>
              <select className={inputCls} value={form.category} onChange={(e) => set("category", e.target.value)}>
                {CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.name}</option>
                ))}
                {/* Preserve an unknown category so editing doesn't silently change it */}
                {form.category && !getCategory(form.category) && (
                  <option value={form.category}>{form.category}</option>
                )}
              </select>
            </div>
            <div>
              <label className={labelCls}>Price (₹) *</label>
              <input className={inputCls} type="number" value={form.price} onChange={(e) => set("price", e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Regular Price (₹)</label>
              <input className={inputCls} type="number" value={form.regularPrice} onChange={(e) => set("regularPrice", e.target.value)} placeholder="optional" />
            </div>
          </div>

          <div>
            <label className={labelCls}>Short Description</label>
            <input className={inputCls} value={form.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} />
          </div>

          <div>
            <label className={labelCls}>Full Description</label>
            <textarea className={inputCls + " resize-none"} rows={4} value={form.description} onChange={(e) => set("description", e.target.value)} />
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {show.weight && (
              <div>
                <label className={labelCls}>Weight</label>
                <input className={inputCls} value={form.weight} onChange={(e) => set("weight", e.target.value)} placeholder="e.g. 250g" />
              </div>
            )}
            {show.blend && (
              <div>
                <label className={labelCls}>Blend</label>
                <input className={inputCls} value={form.blend} onChange={(e) => set("blend", e.target.value)} placeholder="e.g. 100% Pure Coffee" />
              </div>
            )}
            <div>
              <label className={labelCls}>EAN Barcode</label>
              <input className={inputCls} value={form.ean} onChange={(e) => set("ean", e.target.value)} placeholder="e.g. 0745604911184" />
            </div>
          </div>

          {show.roast && (
            <div>
              <label className={labelCls}>Roast Level (select all that apply)</label>
              <div className="flex flex-wrap gap-2">
                {ROAST_LEVELS.map((level) => {
                  const checked = form.roast.includes(level);
                  return (
                    <button
                      type="button"
                      key={level}
                      onClick={() => toggleRoast(level)}
                      aria-pressed={checked}
                      className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition-colors ${
                        checked
                          ? "bg-amber-600/20 border-amber-500 text-amber-200"
                          : "bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500"
                      }`}
                    >
                      <span className={`inline-block w-3 h-3 rounded-sm border ${checked ? "bg-amber-500 border-amber-500" : "border-gray-500"}`} />
                      {level}
                    </button>
                  );
                })}
              </div>
              {form.roast.length === 0 && (
                <p className="text-amber-400/80 text-xs mt-1.5">No roast level selected — this won&apos;t be filterable or shown on the product.</p>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {show.notes && (
              <div>
                <label className={labelCls}>Tasting Notes (comma-separated)</label>
                <input className={inputCls} value={form.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Caramel, Chocolate" />
              </div>
            )}
            <div>
              <label className={labelCls}>Tags (comma-separated)</label>
              <input className={inputCls} value={form.tags} onChange={(e) => set("tags", e.target.value)} placeholder="arabica, filter coffee" />
            </div>
          </div>

          {isGroundCoffee && (
            <div className="border border-gray-800 rounded p-4 space-y-4 bg-gray-900/40">
              <p className="text-amber-400/90 text-xs uppercase tracking-wider font-semibold">Ground Coffee Options</p>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className={labelCls + " mb-0"}>Weight Options (shown as a dropdown; price per weight)</label>
                  <button
                    type="button"
                    onClick={addWeightRow}
                    className="text-amber-400 hover:text-amber-300 text-xs border border-amber-600/50 rounded px-2 py-0.5"
                  >
                    + Add weight
                  </button>
                </div>
                {form.weightOptions.length === 0 ? (
                  <p className="text-gray-500 text-xs">No weight options. Add at least one for customers to choose from.</p>
                ) : (
                  <div className="space-y-2">
                    {form.weightOptions.map((w, i) => (
                      <div key={i} className="flex min-w-0 flex-wrap items-center gap-2">
                        <input
                          className={inputCls + " flex-1"}
                          value={w.label}
                          onChange={(e) => updateWeightRow(i, "label", e.target.value)}
                          placeholder="e.g. 250g"
                        />
                        <div className="relative w-32">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">₹</span>
                          <input
                            className={inputCls + " pl-7"}
                            type="number"
                            value={w.price}
                            onChange={(e) => updateWeightRow(i, "price", e.target.value)}
                            placeholder="price"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => removeWeightRow(i)}
                          className="text-red-400 hover:text-red-300 text-sm px-2"
                          title="Remove"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <p className="text-gray-500 text-xs mt-1">The selected weight&apos;s price is charged. The shop shows a price range when multiple weights exist.</p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className={labelCls + " mb-0"}>Brewing Equipment (select all that apply)</label>
                  <div className="flex items-center gap-2 text-xs">
                    <button type="button" onClick={() => setAllEquipment(true)} className="text-amber-400 hover:text-amber-300">Select all</button>
                    <span className="text-gray-600">·</span>
                    <button type="button" onClick={() => setAllEquipment(false)} className="text-gray-400 hover:text-gray-200">Clear</button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {BREWING_EQUIPMENT_CATALOG.map((item) => {
                    const checked = form.brewingEquipmentOptions.includes(item);
                    return (
                      <button
                        type="button"
                        key={item}
                        onClick={() => toggleEquipment(item)}
                        aria-pressed={checked}
                        className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition-colors ${
                          checked
                            ? "bg-amber-600/20 border-amber-500 text-amber-200"
                            : "bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500"
                        }`}
                      >
                        <span className={`inline-block w-3 h-3 rounded-sm border ${checked ? "bg-amber-500 border-amber-500" : "border-gray-500"}`} />
                        {item}
                      </button>
                    );
                  })}
                </div>
                {form.brewingEquipmentOptions.length === 0 && (
                  <p className="text-amber-400/80 text-xs mt-1.5">No equipment selected — the Brewing Equipment dropdown won&apos;t show on this product.</p>
                )}
              </div>
            </div>
          )}

          {isInstantPremix && (
            <InstantPremixConfiguration
              productType={form.instantPremixProductType}
              variants={form.instantPremixVariants}
              onProductTypeChange={setInstantPremixProductType}
              onVariantChange={updateInstantPremixVariant}
              onAddVariant={addInstantPremixVariant}
              onRemoveVariant={removeInstantPremixVariant}
            />
          )}

          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.inStock} onChange={(e) => set("inStock", e.target.checked)} className="w-4 h-4 rounded accent-amber-500" />
              <span className="text-gray-300 text-sm">In Stock</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.featured} onChange={(e) => set("featured", e.target.checked)} className="w-4 h-4 rounded accent-amber-500" />
              <span className="text-gray-300 text-sm">Featured on Homepage</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.visible} onChange={(e) => set("visible", e.target.checked)} className="w-4 h-4 rounded accent-amber-500" />
              <span className="text-gray-300 text-sm">Show on Site</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.comingSoon} onChange={(e) => set("comingSoon", e.target.checked)} className="w-4 h-4 rounded accent-amber-500" />
              <span className="text-gray-300 text-sm">Coming Soon</span>
            </label>
          </div>
          {!form.visible && (
            <p className="text-amber-400/80 text-xs -mt-2">This product is hidden and will not be visible on the site.</p>
          )}
          {form.comingSoon && (
            <p className="text-amber-400/80 text-xs -mt-2">This product will appear as an upcoming arrival and cannot be added to the cart until Coming Soon is turned off.</p>
          )}

          <div>
            <label className={labelCls}>Product Images</label>
            <ImageUploader images={form.images} onChange={(imgs) => set("images", imgs)} />
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}
        </div>

        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-800">
          <button onClick={onClose} className="text-sm text-gray-400 hover:text-white px-4 py-2">Cancel</button>
          <button
            onClick={save}
            disabled={saving}
            className="bg-amber-600 hover:bg-amber-500 text-white text-sm font-medium px-5 py-2 rounded disabled:opacity-60"
          >
            {saving ? "Saving..." : editId ? "Save Changes" : "Create Product"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Delete Button ─────────────────────────────────────────────────────────────

export function DeleteProductButton({ id, name }: { id: number; name: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  async function doDelete() {
    if (deleting) return;
    setDeleting(true);
    setDeleteError("");
    try {
      const response = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Delete failed");
      router.refresh();
    } catch {
      setDeleteError("Could not delete. Please try again.");
    } finally {
      setDeleting(false);
    }
  }

  if (confirming) {
    return (
      <span className="flex items-center gap-1 text-xs">
        <span className="text-gray-400">Delete &quot;{name}&quot;?</span>
        <button onClick={doDelete} disabled={deleting} aria-busy={deleting} className="text-red-400 hover:text-red-300 underline disabled:opacity-50">{deleting ? "Deleting..." : "Yes"}</button>
        <button onClick={() => setConfirming(false)} disabled={deleting} className="text-gray-500 hover:text-gray-300 underline ml-1 disabled:opacity-50">No</button>
        {deleteError && <span role="alert" className="text-red-400">{deleteError}</span>}
      </span>
    );
  }
  return (
    <button onClick={() => setConfirming(true)} className="text-red-500 hover:text-red-300 text-xs">Delete</button>
  );
}

// ── Toggle Stock ──────────────────────────────────────────────────────────────

export function ToggleStockButton({ id, inStock }: { id: number; inStock: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [optimisticInStock, setOptimisticInStock] = useState(inStock);

  async function toggle() {
    if (loading) return;
    const nextValue = !optimisticInStock;
    setOptimisticInStock(nextValue);
    setLoading(true);
    try {
      const response = await fetch(`/api/admin/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inStock: nextValue }),
      });
      if (!response.ok) throw new Error("Stock update failed");
      router.refresh();
    } catch {
      setOptimisticInStock(!nextValue);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button onClick={toggle} disabled={loading} aria-busy={loading} className={`text-xs px-2 py-0.5 rounded font-medium transition-opacity disabled:opacity-70 ${optimisticInStock ? "bg-green-900 text-green-300 hover:bg-green-800" : "bg-red-900 text-red-300 hover:bg-red-800"}`}>
      {optimisticInStock ? "In Stock" : "Out of Stock"}
    </button>
  );
}

// ── Toggle Visibility ─────────────────────────────────────────────────────────

export function ToggleVisibilityButton({ id, visible }: { id: number; visible: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [optimisticVisible, setOptimisticVisible] = useState(visible);

  async function toggle() {
    if (loading) return;
    const nextValue = !optimisticVisible;
    setOptimisticVisible(nextValue);
    setLoading(true);
    try {
      const response = await fetch(`/api/admin/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visible: nextValue }),
      });
      if (!response.ok) throw new Error("Visibility update failed");
      router.refresh();
    } catch {
      setOptimisticVisible(!nextValue);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button onClick={toggle} disabled={loading} aria-busy={loading} className={`text-xs px-2 py-0.5 rounded font-medium transition-opacity disabled:opacity-70 ${optimisticVisible ? "bg-sky-900 text-sky-300 hover:bg-sky-800" : "bg-gray-700 text-gray-400 hover:bg-gray-600"}`}>
      {optimisticVisible ? "Shown" : "Hidden"}
    </button>
  );
}

// ── Toggle Coming Soon ─────────────────────────────────────────────

export function ToggleComingSoonButton({ id, comingSoon }: { id: number; comingSoon: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [optimisticComingSoon, setOptimisticComingSoon] = useState(comingSoon);

  async function toggle() {
    if (loading) return;
    const nextValue = !optimisticComingSoon;
    setOptimisticComingSoon(nextValue);
    setLoading(true);
    try {
      const response = await fetch(`/api/admin/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ comingSoon: nextValue }),
      });
      if (!response.ok) throw new Error("Coming Soon update failed");
      router.refresh();
    } catch {
      setOptimisticComingSoon(!nextValue);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button onClick={toggle} disabled={loading} aria-busy={loading} className={`text-xs px-2 py-0.5 rounded font-medium transition-opacity disabled:opacity-70 ${optimisticComingSoon ? "bg-amber-900 text-amber-300 hover:bg-amber-800" : "text-gray-600 hover:bg-gray-700"}`}>
      {optimisticComingSoon ? "Coming Soon" : "-"}
    </button>
  );
}

// ── Add / Edit Buttons ─────────────────────────────────────────────

export function AddProductButton() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category");

  // If URL has category parameter, pre-fill it in the form
  const initialWithCategory = categoryParam
    ? { ...EMPTY_FORM, category: categoryParam }
    : EMPTY_FORM;

  return (
    <>
      <button onClick={() => setOpen(true)} className="bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold uppercase tracking-wider px-4 py-2 rounded transition-colors">
        + Add Product
      </button>
      {open && <ProductModal initial={initialWithCategory} onClose={() => { setOpen(false); router.refresh(); }} />}
    </>
  );
}

export function EditProductButton({ product }: { product: DbProduct }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)} className="text-amber-400 hover:text-amber-300 text-xs">Edit</button>
      {open && <ProductModal initial={toForm(product)} editId={product.id} onClose={() => setOpen(false)} />}
    </>
  );
}
