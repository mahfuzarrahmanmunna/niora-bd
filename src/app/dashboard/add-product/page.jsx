"use client";
import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  X,
  Upload,
  Package,
  DollarSign,
  Tag,
  Palette,
  Layers,
  Truck,
  ArrowLeft,
  Loader2,
  Check,
  ChevronRight,
  Plus,
} from "lucide-react";

// ============ HELPERS ============
const cn = (...classes) => classes.filter(Boolean).join(" ");

// ============ STATIC REFERENCE DATA (no fetch needed) ============
const BRANDS = ["SunGuard", "Nike", "Adidas", "Zara", "H&M", "Cotton On"];
const MATERIALS = ["Cotton", "Polyester", "Wool", "Silk", "Denim", "Leather", "Nylon", "Rayon"];
const COLORS = ["Red", "Blue", "Green", "Yellow", "Black", "White", "Pink", "Purple", "Orange", "Brown", "Gray", "Multi-color"];
const CLOTHING_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL"];
const SHOE_SIZES = Array.from({ length: 30 }, (_, i) => i + 5);

// ============ SECTION WRAPPER ============
const FormSection = ({ icon: Icon, title, description, children }) => (
  <section className="bg-white border border-stone-200 overflow-hidden">
    <header className="flex items-center gap-3 px-6 py-4 border-b border-stone-200 bg-stone-50/50">
      <div className="flex h-9 w-9 items-center justify-center bg-amber-500/10 border border-amber-500/30 text-amber-600 flex-shrink-0">
        <Icon className="h-4 w-4" />
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="text-sm font-bold uppercase tracking-[0.15em] text-stone-900">{title}</h3>
        {description && <p className="text-[11px] text-stone-500 mt-0.5">{description}</p>}
      </div>
    </header>
    <div className="p-6">{children}</div>
  </section>
);

// ============ FIELD WRAPPER ============
const Field = ({ label, htmlFor, required, hint, error, children }) => (
  <div className="space-y-2">
    <div className="flex items-baseline justify-between">
      <label htmlFor={htmlFor} className="block text-[10px] uppercase tracking-[0.2em] text-stone-500 font-medium">
        {label}
        {required && <span className="text-amber-600 ml-1">*</span>}
      </label>
      {hint && <span className="text-[10px] text-stone-400">{hint}</span>}
    </div>
    {children}
    {error && <p className="text-xs text-rose-600 flex items-center gap-1.5"><X className="h-3 w-3" />{error}</p>}
  </div>
);

// ============ STYLED INPUTS ============
const inputCls = (error) =>
  cn(
    "w-full px-4 py-3 bg-stone-50 border rounded-none focus:outline-none focus:bg-white text-sm transition-all placeholder-stone-400",
    error ? "border-rose-400 focus:border-rose-500" : "border-stone-200 focus:border-amber-500"
  );

const StyledInput = (props) => <input {...props} className={cn(inputCls(props.error), props.className)} />;
const StyledTextarea = (props) => (
  <textarea {...props} className={cn(inputCls(false), "resize-none", props.className)} />
);
const StyledSelect = ({ children, ...props }) => (
  <select {...props} className={cn(inputCls(false), "appearance-none cursor-pointer")}>
    {props.placeholder && <option value="">{props.placeholder}</option>}
    {children}
  </select>
);

// ============ TAG CHIP ============
const TagChip = ({ label, onRemove, variant = "default" }) => (
  <span className={cn(
    "inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium border",
    variant === "default" ? "bg-stone-100 text-stone-700 border-stone-200" : "bg-amber-500/10 text-amber-700 border-amber-500/30"
  )}>
    {label}
    <button type="button" onClick={onRemove} className="text-stone-400 hover:text-rose-500">
      <X className="h-3 w-3" />
    </button>
  </span>
);

const SizePill = ({ size, active, onClick }) => (
  <button type="button" onClick={onClick} className={cn(
    "h-10 px-3 text-xs font-semibold uppercase tracking-wider border transition-all",
    active ? "bg-amber-500 text-stone-900 border-amber-400" : "bg-stone-50 text-stone-600 border-stone-200 hover:border-amber-400 hover:text-amber-700"
  )}>
    {size}
  </button>
);

// ============ DYNAMIC FIELD (renders from category.customFields) ============
const DynamicField = ({ field, value, onChange }) => {
  const requiredMark = field.required ? <span className="text-amber-600 ml-1">*</span> : null;
  const unitSuffix = field.unit ? <span className="text-[10px] text-stone-400 ml-1">({field.unit})</span> : null;

  const labelEl = (
    <label className="block text-[10px] uppercase tracking-[0.2em] text-stone-500 font-medium">
      {field.label}{requiredMark}{unitSuffix}
    </label>
  );

  const wrap = (control) => (
    <div className="space-y-2">
      {labelEl}
      {control}
      {field.helpText && <p className="text-[10px] text-stone-400">{field.helpText}</p>}
    </div>
  );

  switch (field.type) {
    case "select":
      return wrap(
        <StyledSelect value={value || ""} onChange={(e) => onChange(field.name, e.target.value)} placeholder="Select...">
          {(field.options || []).map((opt) => <option key={opt} value={opt}>{opt}</option>)}
        </StyledSelect>
      );
    case "textarea":
      return wrap(
        <StyledTextarea value={value || ""} onChange={(e) => onChange(field.name, e.target.value)} placeholder={field.placeholder} rows={3} />
      );
    case "boolean":
      return (
        <div className="space-y-2">
          <label className="flex items-center gap-2 cursor-pointer text-sm text-stone-700">
            <input
              type="checkbox"
              checked={Boolean(value)}
              onChange={(e) => onChange(field.name, e.target.checked)}
              className="h-4 w-4 text-amber-600 border-stone-300 rounded focus:ring-amber-500"
            />
            {field.label}{requiredMark}
          </label>
          {field.helpText && <p className="text-[10px] text-stone-400">{field.helpText}</p>}
        </div>
      );
    case "color":
      return wrap(
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={value || "#000000"}
            onChange={(e) => onChange(field.name, e.target.value)}
            className="h-10 w-16 border border-stone-200 rounded-none cursor-pointer"
          />
          <input
            type="text"
            value={value || ""}
            onChange={(e) => onChange(field.name, e.target.value)}
            placeholder={field.placeholder || "#RRGGBB"}
            className={inputCls(false) + " flex-1"}
          />
        </div>
      );
    case "number":
      return wrap(
        <div className="flex items-stretch">
          <StyledInput
            type="number"
            value={value ?? ""}
            onChange={(e) => onChange(field.name, e.target.value === "" ? "" : parseFloat(e.target.value))}
            placeholder={field.placeholder}
            step="any"
          />
          {field.unit && (
            <span className="inline-flex items-center px-3 bg-stone-100 border border-l-0 border-stone-200 text-xs text-stone-600">
              {field.unit}
            </span>
          )}
        </div>
      );
    case "text":
    default:
      return wrap(
        <StyledInput
          type="text"
          value={value || ""}
          onChange={(e) => onChange(field.name, e.target.value)}
          placeholder={field.placeholder}
        />
      );
  }
};

// ============ MAIN COMPONENT ============
export default function AddProduct() {
  const router = useRouter();

  const [productData, setProductData] = useState({
    id: "",
    name: "",
    brand: "",
    category: "",
    price: "",
    discount: "",
    finalPrice: "",
    color: "",
    description: "",
    rating: 0,
    stock: "",
    expirationDate: "",
    features: [],
    tags: [],
    shipping: { insideDhaka: "", outsideDhaka: "" },
  });

  // Categories fetched from API (lightweight: just name + id + customFields)
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  // Dynamic custom-field values keyed by field.name
  const [customFieldValues, setCustomFieldValues] = useState({});

  // Tag input states
  const [newFeature, setNewFeature] = useState("");
  const [newTag, setNewTag] = useState("");

  // Image upload state
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingImages, setIsUploadingImages] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // -------- FETCH CATEGORIES (lightweight, runs once on mount) --------
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        // lite=1 skips the product-count aggregation → fast even with 10k products
        const res = await fetch("/api/categories?lite=1");
        const data = await res.json();
        if (!cancelled && data.success) {
          setCategories(data.data);
          // Auto-select first category if none selected
          if (data.data.length > 0 && !productData.category) {
            setProductData((prev) => ({ ...prev, category: data.data[0].name }));
          }
        }
      } catch (err) {
        console.error("Failed to load categories:", err);
        toast.error("Failed to load categories");
      } finally {
        if (!cancelled) setCategoriesLoading(false);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // -------- Derived: the currently-selected category object --------
  const selectedCategory = useMemo(
    () => categories.find((c) => c.name === productData.category) || null,
    [categories, productData.category]
  );

  // -------- Handlers --------
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProductData((prev) => ({ ...prev, [name]: value }));

    if (name === "price" || name === "discount") {
      const price = name === "price" ? parseFloat(value) || 0 : parseFloat(productData.price) || 0;
      const discount = name === "discount" ? parseFloat(value) || 0 : parseFloat(productData.discount) || 0;
      const finalPrice = price * (1 - discount / 100);
      setProductData((prev) => ({ ...prev, finalPrice: finalPrice.toFixed(2) }));
    }
  };

  const handleCategoryChange = (e) => {
    const name = e.target.value;
    setProductData((prev) => ({ ...prev, category: name }));
    // Reset custom field values when category changes
    setCustomFieldValues({});
  };

  const handleCustomFieldChange = (fieldName, value) => {
    setCustomFieldValues((prev) => ({ ...prev, [fieldName]: value }));
  };

  const handleShippingChange = (e) => {
    const { name, value } = e.target;
    setProductData((prev) => ({ ...prev, shipping: { ...prev.shipping, [name]: value } }));
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    if (imageFiles.length + files.length > 5) {
      toast.error("You can upload a maximum of 5 images");
      return;
    }
    setImageFiles((prev) => [...prev, ...files]);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews((prev) => [...prev, { file, preview: reader.result, id: Date.now() + Math.random() }]);
      };
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  };

  const removeImage = (index) => {
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
    setImageFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const addFeature = () => {
    if (newFeature.trim()) {
      setProductData((prev) => ({ ...prev, features: [...prev.features, newFeature.trim()] }));
      setNewFeature("");
    }
  };
  const removeFeature = (i) => setProductData((prev) => ({ ...prev, features: prev.features.filter((_, x) => x !== i) }));

  const addTag = () => {
    if (newTag.trim()) {
      setProductData((prev) => ({ ...prev, tags: [...prev.tags, newTag.trim()] }));
      setNewTag("");
    }
  };
  const removeTag = (i) => setProductData((prev) => ({ ...prev, tags: prev.tags.filter((_, x) => x !== i) }));

  // -------- Image upload to ImgBB --------
  const uploadImagesToImgBB = async (files) => {
    const apiKey = "f2f3f75de26957d089ecdb402788644c";
    const results = await Promise.all(
      files.map(async (file) => {
        const formData = new FormData();
        formData.append("key", apiKey);
        const base64 = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result.replace(/^data:image\/[a-z]+;base64,/, ""));
          reader.readAsDataURL(file);
        });
        formData.append("image", base64);
        const res = await fetch("https://api.imgbb.com/1/upload", { method: "POST", body: formData });
        const json = await res.json();
        if (!json.success) throw new Error(json.error?.message || "Upload failed");
        return json.data.url;
      })
    );
    return results;
  };

  // -------- Submit --------
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Validate required custom fields
      if (selectedCategory?.customFields) {
        for (const f of selectedCategory.customFields) {
          if (f.required && (customFieldValues[f.name] === undefined || customFieldValues[f.name] === "")) {
            toast.error(`"${f.label}" is required`);
            setIsSubmitting(false);
            return;
          }
        }
      }

      let productId = productData.id;
      if (!productId) {
        const prefix = (productData.category || "PRD").substring(0, 3).toUpperCase();
        productId = `${prefix}${Math.floor(1000 + Math.random() * 9000)}`;
      }

      let imageUrls = [];
      if (imageFiles.length > 0) {
        setIsUploadingImages(true);
        try {
          imageUrls = await uploadImagesToImgBB(imageFiles);
          toast.success("Images uploaded!");
        } catch (err) {
          toast.error("Image upload failed");
          setIsSubmitting(false);
          setIsUploadingImages(false);
          return;
        } finally {
          setIsUploadingImages(false);
        }
      }

      const submissionData = {
        ...productData,
        id: productId,
        images: imageUrls,
        price: parseFloat(productData.price),
        discount: parseFloat(productData.discount) || 0,
        finalPrice: parseFloat(productData.finalPrice),
        stock: parseInt(productData.stock),
        rating: parseFloat(productData.rating),
        shipping: {
          insideDhaka: parseFloat(productData.shipping.insideDhaka) || 0,
          outsideDhaka: parseFloat(productData.shipping.outsideDhaka) || 0,
        },
        // Category-specific dynamic field values
        customAttributes: customFieldValues,
      };

      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submissionData),
      });
      const data = await res.json();

      if (res.ok) {
        setShowSuccess(true);
        toast.success("Product added!");
        setTimeout(() => router.push("/dashboard/manage-products"), 1200);
      } else {
        toast.error(data.message || "Failed to add product");
      }
    } catch (err) {
      console.error(err);
      toast.error("Unexpected error");
    } finally {
      setIsSubmitting(false);
    }
  };

  // ============ RENDER ============
  return (
    <div className="min-h-screen bg-stone-50">
      <div className="max-w-5xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* ====== HEADER ====== */}
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-stone-500 hover:text-amber-700 mb-4"
          >
            <ArrowLeft className="h-3 w-3" />
            Back
          </button>
          <div className="flex items-center gap-4 mb-2">
            <div className="flex h-12 w-12 items-center justify-center bg-stone-900 text-amber-400 border border-stone-800">
              <Package className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-amber-700 mb-1 font-medium">Inventory Management</p>
              <h1 className="text-3xl font-bold uppercase tracking-[0.1em] text-stone-900">
                Add New Product<span className="text-amber-500">.</span>
              </h1>
            </div>
          </div>
          <p className="text-sm text-stone-500 max-w-2xl">
            Fields marked with <span className="text-amber-600">*</span> are required.
            Category-specific fields appear automatically based on the selected category.
          </p>
        </div>

        {showSuccess && (
          <div className="mb-6 bg-emerald-50 border border-emerald-200 px-4 py-3 flex items-center gap-3">
            <Check className="h-4 w-4 text-emerald-700" />
            <p className="text-sm text-emerald-700 font-medium">Product added! Redirecting...</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* ============ SECTION 1: BASIC INFO ============ */}
          <FormSection icon={Package} title="Basic Information" description="Core product details">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <Field label="Product Name" htmlFor="name" required>
                <StyledInput id="name" name="name" value={productData.name} onChange={handleInputChange} placeholder="e.g. Heritage Automatic 42mm" required />
              </Field>

              <Field label="Brand" htmlFor="brand">
                <StyledSelect value={productData.brand} onChange={handleInputChange} name="brand" placeholder="Select brand">
                  {BRANDS.map((b) => <option key={b} value={b}>{b}</option>)}
                </StyledSelect>
              </Field>

              <Field label="Category" htmlFor="category" required>
                {categoriesLoading ? (
                  <div className="flex items-center gap-2 px-4 py-3 bg-stone-50 border border-stone-200 text-sm text-stone-400">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading categories...
                  </div>
                ) : categories.length === 0 ? (
                  <div className="px-4 py-3 bg-rose-50 border border-rose-200 text-sm text-rose-700">
                    No categories found. Create one in Manage Categories first.
                  </div>
                ) : (
                  <StyledSelect value={productData.category} onChange={handleCategoryChange} placeholder="Select category">
                    {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
                  </StyledSelect>
                )}
                {selectedCategory?.customFields?.length > 0 && (
                  <p className="text-[10px] text-stone-400 mt-1.5">
                    {selectedCategory.customFields.length} category-specific field(s) will appear below.
                  </p>
                )}
              </Field>

              <Field label="Product ID" htmlFor="id" hint="Auto-generated if empty">
                <StyledInput id="id" name="id" value={productData.id} onChange={handleInputChange} placeholder="e.g. WAT025" />
              </Field>
            </div>
          </FormSection>

          {/* ============ SECTION 2: PRICING ============ */}
          <FormSection icon={DollarSign} title="Pricing & Inventory" description="Set price, discount, and stock">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              <Field label="Base Price (৳)" htmlFor="price" required>
                <StyledInput id="price" name="price" type="number" step="0.01" min="0" value={productData.price} onChange={handleInputChange} placeholder="22.99" required />
              </Field>
              <Field label="Discount (%)" htmlFor="discount">
                <StyledInput id="discount" name="discount" type="number" step="0.01" min="0" max="100" value={productData.discount} onChange={handleInputChange} placeholder="15" />
              </Field>
              <Field label="Final Price (৳)" htmlFor="finalPrice" hint="Auto-calculated">
                <StyledInput id="finalPrice" name="finalPrice" type="number" value={productData.finalPrice} readOnly className="bg-stone-100 cursor-not-allowed" placeholder="0.00" />
              </Field>
              <Field label="Stock" htmlFor="stock" required>
                <StyledInput id="stock" name="stock" type="number" min="0" value={productData.stock} onChange={handleInputChange} placeholder="145" required />
              </Field>
            </div>
          </FormSection>

          {/* ============ SECTION 3: VISUALS ============ */}
          <FormSection icon={Palette} title="Visuals & Attributes" description="Images, color, description">
            <div className="space-y-5">
              <Field label="Product Images" hint="Max 5 · PNG/JPG/GIF up to 10MB">
                <div className="border-2 border-dashed border-stone-300 p-6 text-center bg-stone-50/50 hover:border-amber-400 transition-colors">
                  <div className="space-y-3">
                    <div className="flex justify-center">
                      <div className="h-12 w-12 flex items-center justify-center bg-amber-500/10 border border-amber-500/30 text-amber-600">
                        <Upload className="h-5 w-5" />
                      </div>
                    </div>
                    <div className="flex items-center justify-center text-sm text-stone-600">
                      <label htmlFor="image-upload" className="cursor-pointer font-semibold text-amber-700 hover:text-amber-900 uppercase tracking-wider text-xs">
                        <span>Upload files</span>
                        <input id="image-upload" type="file" className="sr-only" accept="image/*" multiple onChange={handleImageUpload} />
                      </label>
                      <span className="px-2 text-stone-400">or drag and drop</span>
                    </div>
                  </div>

                  {imagePreviews.length > 0 && (
                    <div className="mt-5 pt-5 border-t border-stone-200">
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                        {imagePreviews.map((img, i) => (
                          <div key={img.id} className="relative group">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={img.preview} alt={`Preview ${i + 1}`} className="h-24 w-full object-cover border border-stone-200" />
                            <button type="button" onClick={() => removeImage(i)} className="absolute -top-2 -right-2 h-6 w-6 bg-rose-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100">
                              <X className="h-3.5 w-3.5" />
                            </button>
                            <span className="absolute bottom-0 left-0 right-0 bg-stone-900/80 text-white text-[9px] uppercase tracking-wider py-0.5 text-center">
                              {i === 0 ? "Primary" : `Image ${i + 1}`}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </Field>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Field label="Color">
                  <StyledSelect value={productData.color} onChange={(e) => setProductData((p) => ({ ...p, color: e.target.value }))} placeholder="Select color">
                    {COLORS.map((c) => <option key={c} value={c}>{c}</option>)}
                  </StyledSelect>
                </Field>
                <Field label="Rating">
                  <StyledSelect value={productData.rating.toString()} onChange={(e) => setProductData((p) => ({ ...p, rating: parseFloat(e.target.value) }))}>
                    <option value="0">No rating</option>
                    {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} Star{n > 1 ? "s" : ""}</option>)}
                  </StyledSelect>
                </Field>
              </div>

              <Field label="Description" htmlFor="description" required>
                <StyledTextarea id="description" name="description" value={productData.description} onChange={handleInputChange} placeholder="Brief description of the product..." rows={4} required />
              </Field>
            </div>
          </FormSection>

          {/* ============ SECTION 4: FEATURES & TAGS ============ */}
          <FormSection icon={Tag} title="Features & Tags" description="Highlight features and improve discoverability">
            <div className="space-y-5">
              <Field label="Features">
                <div className="flex gap-2 mb-3">
                  <StyledInput value={newFeature} onChange={(e) => setNewFeature(e.target.value)} placeholder="Add feature (e.g. Waterproof)" onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addFeature())} />
                  <button type="button" onClick={addFeature} className="px-4 py-3 bg-stone-900 text-white text-xs font-semibold uppercase tracking-[0.15em] hover:bg-amber-500 hover:text-stone-900 flex items-center gap-1.5 whitespace-nowrap">
                    <Plus className="h-3.5 w-3.5" /> Add
                  </button>
                </div>
                {productData.features.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {productData.features.map((f, i) => <TagChip key={i} label={f} onRemove={() => removeFeature(i)} variant="amber" />)}
                  </div>
                ) : <p className="text-xs text-stone-400 italic">No features added.</p>}
              </Field>

              <Field label="Tags" hint="Used for search & filtering">
                <div className="flex gap-2 mb-3">
                  <StyledInput value={newTag} onChange={(e) => setNewTag(e.target.value)} placeholder="Add tag (e.g. summer, best-seller)" onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())} />
                  <button type="button" onClick={addTag} className="px-4 py-3 bg-stone-900 text-white text-xs font-semibold uppercase tracking-[0.15em] hover:bg-amber-500 hover:text-stone-900 flex items-center gap-1.5 whitespace-nowrap">
                    <Plus className="h-3.5 w-3.5" /> Add
                  </button>
                </div>
                {productData.tags.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {productData.tags.map((t, i) => <TagChip key={i} label={t} onRemove={() => removeTag(i)} />)}
                  </div>
                ) : <p className="text-xs text-stone-400 italic">No tags added.</p>}
              </Field>
            </div>
          </FormSection>

          {/* ============ SECTION 5: CATEGORY-SPECIFIC (DYNAMIC) ============ */}
          <FormSection
            icon={Layers}
            title="Category-Specific Details"
            description={selectedCategory ? `Fields defined for "${selectedCategory.name}"` : "Select a category first"}
          >
            {!selectedCategory ? (
              <p className="text-sm text-stone-500 italic">Select a category above to see its specific fields.</p>
            ) : !selectedCategory.customFields || selectedCategory.customFields.length === 0 ? (
              <p className="text-sm text-stone-500 italic">
                No custom fields defined for "{selectedCategory.name}". Add some in Manage Categories to extend this form.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {selectedCategory.customFields.map((field) => (
                  <DynamicField
                    key={field.id || field.name}
                    field={field}
                    value={customFieldValues[field.name]}
                    onChange={handleCustomFieldChange}
                  />
                ))}
              </div>
            )}
          </FormSection>

          {/* ============ SECTION 6: SHIPPING ============ */}
          <FormSection icon={Truck} title="Shipping Information" description="Delivery charges in Taka (৳)">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <Field label="Inside Dhaka (৳)" htmlFor="insideDhaka">
                <StyledInput id="insideDhaka" name="insideDhaka" type="number" min="0" value={productData.shipping.insideDhaka} onChange={handleShippingChange} placeholder="e.g. 60" />
              </Field>
              <Field label="Outside Dhaka (৳)" htmlFor="outsideDhaka">
                <StyledInput id="outsideDhaka" name="outsideDhaka" type="number" min="0" value={productData.shipping.outsideDhaka} onChange={handleShippingChange} placeholder="e.g. 120" />
              </Field>
            </div>
          </FormSection>

          {/* ============ SUBMIT ============ */}
          <div className="flex justify-end items-center gap-3 pt-2">
            <button type="button" onClick={() => router.back()} className="px-6 py-3.5 bg-white border border-stone-300 text-stone-700 text-xs font-semibold uppercase tracking-[0.2em] hover:bg-stone-100">
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || isUploadingImages || showSuccess || categoriesLoading}
              className="group inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-stone-900 text-white text-xs font-semibold uppercase tracking-[0.2em] hover:bg-amber-500 hover:text-stone-900 disabled:bg-stone-300 disabled:text-stone-500 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                isUploadingImages ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Uploading Images...</>
                ) : (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Adding Product...</>
                )
              ) : showSuccess ? (
                <><Check className="h-4 w-4" /> Added</>
              ) : (
                <>Add Product <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}