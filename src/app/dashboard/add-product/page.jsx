"use client";
import { useState, useEffect, useMemo, useRef } from "react";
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
  Camera,
  Image as ImageIcon,
  Star,
} from "lucide-react";

// ============ HELPERS ============
const cn = (...classes) => classes.filter(Boolean).join(" ");

// ============ INITIAL BRANDS (seeded + persisted to localStorage) ============
const SEED_BRANDS = ["SunGuard", "Nike", "Adidas", "Zara", "H&M", "Cotton On", "MR Imperial"];
const BRANDS_STORAGE_KEY = "mrimperial_brands";

function loadBrands() {
  if (typeof window === "undefined") return SEED_BRANDS;
  try {
    const stored = localStorage.getItem(BRANDS_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  return SEED_BRANDS;
}

function saveBrands(brands) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(BRANDS_STORAGE_KEY, JSON.stringify(brands));
  } catch {}
}

// ============ STATIC REFERENCE DATA ============
const COLORS = ["Red", "Blue", "Green", "Yellow", "Black", "White", "Pink", "Purple", "Orange", "Brown", "Gray", "Multi-color"];

// ============ STYLED INPUTS (mobile-optimized: 44px+ tap targets, 16px font to prevent iOS zoom) ============
const inputCls =
  "w-full px-4 py-3.5 bg-stone-50 border border-stone-200 rounded-none focus:outline-none focus:bg-white focus:border-amber-500 text-base md:text-sm transition-all placeholder-stone-400";

const StyledInput = (props) => <input {...props} className={cn(inputCls, props.className)} />;
const StyledTextarea = (props) => <textarea {...props} className={cn(inputCls, "resize-none", props.className)} />;
const StyledSelect = ({ children, ...props }) => (
  <select {...props} className={cn(inputCls, "appearance-none cursor-pointer pr-10")}>
    {props.placeholder && <option value="">{props.placeholder}</option>}
    {children}
  </select>
);

// ============ FIELD WRAPPER ============
const Field = ({ label, htmlFor, required, hint, error, children }) => (
  <div className="space-y-2">
    <div className="flex items-baseline justify-between gap-2">
      <label htmlFor={htmlFor} className="block text-[10px] md:text-[11px] uppercase tracking-[0.2em] text-stone-500 font-medium">
        {label}
        {required && <span className="text-amber-600 ml-1">*</span>}
      </label>
      {hint && <span className="text-[10px] text-stone-400 text-right">{hint}</span>}
    </div>
    {children}
    {error && <p className="text-xs text-rose-600 flex items-center gap-1.5"><X className="h-3 w-3" />{error}</p>}
  </div>
);

// ============ SECTION WRAPPER ============
const FormSection = ({ icon: Icon, title, description, children, id }) => (
  <section id={id} className="bg-white border border-stone-200 overflow-hidden scroll-mt-20">
    <header className="flex items-center gap-3 px-4 md:px-6 py-4 border-b border-stone-200 bg-stone-50/50">
      <div className="flex h-9 w-9 md:h-10 md:w-10 items-center justify-center bg-amber-500/10 border border-amber-500/30 text-amber-600 flex-shrink-0">
        <Icon className="h-4 w-4 md:h-5 md:w-5" />
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="text-xs md:text-sm font-bold uppercase tracking-[0.15em] text-stone-900">{title}</h3>
        {description && <p className="text-[10px] md:text-[11px] text-stone-500 mt-0.5 truncate md:whitespace-normal">{description}</p>}
      </div>
    </header>
    <div className="p-4 md:p-6">{children}</div>
  </section>
);

// ============ TAG CHIP ============
const TagChip = ({ label, onRemove, variant = "default" }) => (
  <span className={cn(
    "inline-flex items-center gap-1.5 px-3 py-1.5 text-xs md:text-[11px] font-medium border",
    variant === "default" ? "bg-stone-100 text-stone-700 border-stone-200" : "bg-amber-500/10 text-amber-700 border-amber-500/30"
  )}>
    {label}
    <button
      type="button"
      onClick={onRemove}
      className="text-stone-400 hover:text-rose-500 transition-colors p-0.5 -mr-1"
      aria-label={`Remove ${label}`}
    >
      <X className="h-3.5 w-3.5" />
    </button>
  </span>
);

// ============ DYNAMIC FIELD ============
const DynamicField = ({ field, value, onChange }) => {
  const requiredMark = field.required ? <span className="text-amber-600 ml-1">*</span> : null;
  const unitSuffix = field.unit ? <span className="text-[10px] text-stone-400 ml-1">({field.unit})</span> : null;
  const labelEl = (
    <label className="block text-[10px] md:text-[11px] uppercase tracking-[0.2em] text-stone-500 font-medium">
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
      return wrap(<StyledTextarea value={value || ""} onChange={(e) => onChange(field.name, e.target.value)} placeholder={field.placeholder} rows={3} />);
    case "boolean":
      return (
        <div className="space-y-2">
          <label className="flex items-center gap-2.5 cursor-pointer text-sm text-stone-700 py-2">
            <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(field.name, e.target.checked)} className="h-5 w-5 text-amber-600 border-stone-300 rounded focus:ring-amber-500" />
            {field.label}{requiredMark}
          </label>
          {field.helpText && <p className="text-[10px] text-stone-400">{field.helpText}</p>}
        </div>
      );
    case "color":
      return wrap(
        <div className="flex items-center gap-2">
          <input type="color" value={value || "#000000"} onChange={(e) => onChange(field.name, e.target.value)} className="h-12 w-16 border border-stone-200 rounded-none cursor-pointer" />
          <input type="text" value={value || ""} onChange={(e) => onChange(field.name, e.target.value)} placeholder={field.placeholder || "#RRGGBB"} className={cn(inputCls, "flex-1")} />
        </div>
      );
    case "number":
      return wrap(
        <div className="flex items-stretch">
          <input
            type="number"
            inputMode="decimal"
            value={value ?? ""}
            onChange={(e) => onChange(field.name, e.target.value === "" ? "" : parseFloat(e.target.value))}
            placeholder={field.placeholder}
            step="any"
            className={cn(inputCls, "flex-1")}
          />
          {field.unit && <span className="inline-flex items-center px-3 bg-stone-100 border border-l-0 border-stone-200 text-xs text-stone-600">{field.unit}</span>}
        </div>
      );
    case "text":
    default:
      return wrap(<input type="text" value={value || ""} onChange={(e) => onChange(field.name, e.target.value)} placeholder={field.placeholder} className={inputCls} />);
  }
};

// ============ BRAND SELECTOR WITH ADD-NEW ============
function BrandSelector({ brands, value, onChange, onAddNew }) {
  const [showInput, setShowInput] = useState(false);
  const [newBrand, setNewBrand] = useState("");
  const inputRef = useRef(null);

  const handleAdd = () => {
    const trimmed = newBrand.trim();
    if (!trimmed) {
      toast.error("Brand name cannot be empty");
      return;
    }
    if (brands.some((b) => b.toLowerCase() === trimmed.toLowerCase())) {
      toast.error(`Brand "${trimmed}" already exists`);
      onChange(trimmed);
      setShowInput(false);
      setNewBrand("");
      return;
    }
    onAddNew(trimmed);
    onChange(trimmed);
    setNewBrand("");
    setShowInput(false);
    toast.success(`Brand "${trimmed}" added`);
  };

  useEffect(() => {
    if (showInput && inputRef.current) {
      inputRef.current.focus();
    }
  }, [showInput]);

  if (showInput) {
    return (
      <div className="space-y-2">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={newBrand}
            onChange={(e) => setNewBrand(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") { e.preventDefault(); handleAdd(); }
              if (e.key === "Escape") { setShowInput(false); setNewBrand(""); }
            }}
            placeholder="Enter new brand name"
            className={cn(inputCls, "flex-1")}
          />
          <button
            type="button"
            onClick={handleAdd}
            className="px-4 py-3.5 bg-amber-500 text-stone-900 text-xs font-semibold uppercase tracking-[0.15em] hover:bg-amber-400 transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            <Check className="h-4 w-4" />
            Save
          </button>
          <button
            type="button"
            onClick={() => { setShowInput(false); setNewBrand(""); }}
            className="px-4 py-3.5 border border-stone-300 text-stone-600 hover:bg-stone-100 transition-colors flex items-center"
            aria-label="Cancel add brand"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => { setShowInput(false); setNewBrand(""); }}
          className="text-[11px] uppercase tracking-wider text-stone-500 hover:text-stone-700"
        >
          ← Back to list
        </button>
      </div>
    );
  }

  return (
    <div className="flex gap-2">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(inputCls, "appearance-none cursor-pointer pr-10 flex-1")}
      >
        <option value="">Select brand</option>
        {brands.map((b) => <option key={b} value={b}>{b}</option>)}
      </select>
      <button
        type="button"
        onClick={() => setShowInput(true)}
        className="px-4 py-3.5 bg-stone-900 text-white hover:bg-amber-500 hover:text-stone-900 transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
        aria-label="Add new brand"
      >
        <Plus className="h-4 w-4" />
        <span className="text-xs font-semibold uppercase tracking-[0.15em] hidden sm:inline">New</span>
      </button>
    </div>
  );
}

// ============ MOBILE IMAGE UPLOAD ============
function ImageUploader({ previews, onUpload, onRemove, onReorder }) {
  const inputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const handleFiles = (files, fromCamera = false) => {
    if (!files || files.length === 0) return;
    if (previews.length + files.length > 5) {
      toast.error(`Maximum 5 images. You have ${previews.length} already.`);
      return;
    }
    onUpload(Array.from(files), fromCamera);
    if (inputRef.current) inputRef.current.value = "";
    if (cameraInputRef.current) cameraInputRef.current.value = "";
  };

  return (
    <div className="space-y-3">
      {/* Upload area */}
      {previews.length < 5 && (
        <div className="border-2 border-dashed border-stone-300 bg-stone-50/50 hover:border-amber-400 transition-colors">
          {/* Desktop: drag-and-drop style */}
          <div className="hidden md:block p-6 text-center">
            <div className="flex justify-center mb-3">
              <div className="h-12 w-12 flex items-center justify-center bg-amber-500/10 border border-amber-500/30 text-amber-600">
                <Upload className="h-5 w-5" />
              </div>
            </div>
            <label className="cursor-pointer">
              <span className="font-semibold text-amber-700 hover:text-amber-900 uppercase tracking-wider text-xs">Click to upload</span>
              <span className="text-stone-400"> or drag and drop</span>
              <input
                ref={inputRef}
                type="file"
                className="sr-only"
                accept="image/*"
                multiple
                onChange={(e) => handleFiles(e.target.files)}
              />
            </label>
            <p className="text-[10px] text-stone-400 mt-1">PNG, JPG, GIF up to 10MB</p>
          </div>

          {/* Mobile: big tappable buttons */}
          <div className="md:hidden grid grid-cols-2 divide-x divide-stone-200">
            <label className="flex flex-col items-center justify-center py-6 px-2 cursor-pointer active:bg-amber-50 transition-colors">
              <div className="h-10 w-10 flex items-center justify-center bg-amber-500/10 border border-amber-500/30 text-amber-600 mb-2">
                <ImageIcon className="h-5 w-5" />
              </div>
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-700">Gallery</span>
              <span className="text-[10px] text-stone-400 mt-0.5">Select multiple</span>
              <input
                ref={inputRef}
                type="file"
                className="sr-only"
                accept="image/*"
                multiple
                onChange={(e) => handleFiles(e.target.files)}
              />
            </label>
            <label className="flex flex-col items-center justify-center py-6 px-2 cursor-pointer active:bg-amber-50 transition-colors">
              <div className="h-10 w-10 flex items-center justify-center bg-amber-500/10 border border-amber-500/30 text-amber-600 mb-2">
                <Camera className="h-5 w-5" />
              </div>
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-700">Camera</span>
              <span className="text-[10px] text-stone-400 mt-0.5">Take a photo</span>
              <input
                ref={cameraInputRef}
                type="file"
                className="sr-only"
                accept="image/*"
                capture="environment"
                onChange={(e) => handleFiles(e.target.files, true)}
              />
            </label>
          </div>
        </div>
      )}

      {/* Previews: horizontal scroll on mobile, grid on desktop */}
      {previews.length > 0 && (
        <div className="md:grid md:grid-cols-5 md:gap-3">
          {/* Mobile: horizontal scroll strip */}
          <div className="md:hidden -mx-4 px-4 flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory">
            {previews.map((img, i) => (
              <div key={img.id} className="relative flex-shrink-0 w-28 h-28 snap-start">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.preview} alt={`Preview ${i + 1}`} className="h-full w-full object-cover border border-stone-200" />
                {/* Always-visible remove button on mobile */}
                <button
                  type="button"
                  onClick={() => onRemove(i)}
                  className="absolute top-1 right-1 h-7 w-7 bg-rose-500 text-white flex items-center justify-center shadow-md"
                  aria-label={`Remove image ${i + 1}`}
                >
                  <X className="h-4 w-4" />
                </button>
                <span className="absolute bottom-0 left-0 right-0 bg-stone-900/80 text-white text-[9px] uppercase tracking-wider py-0.5 text-center">
                  {i === 0 ? "Primary" : `#${i + 1}`}
                </span>
              </div>
            ))}
            {/* Slot counter at end */}
            <div className="flex-shrink-0 w-28 h-28 border-2 border-dashed border-stone-200 flex flex-col items-center justify-center text-center px-2">
              <span className="text-xs font-semibold text-stone-500 tabular-nums">{previews.length}/5</span>
              <span className="text-[9px] uppercase tracking-wider text-stone-400 mt-1">images</span>
            </div>
          </div>

          {/* Desktop: grid */}
          {previews.map((img, i) => (
            <div key={`desktop-${img.id}`} className="hidden md:block relative group">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.preview} alt={`Preview ${i + 1}`} className="h-24 w-full object-cover border border-stone-200" />
              <button
                type="button"
                onClick={() => onRemove(i)}
                className="absolute -top-2 -right-2 h-6 w-6 bg-rose-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                aria-label={`Remove image ${i + 1}`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
              <span className="absolute bottom-0 left-0 right-0 bg-stone-900/80 text-white text-[9px] uppercase tracking-wider py-0.5 text-center">
                {i === 0 ? "Primary" : `Image ${i + 1}`}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Helper text */}
      <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-stone-400">
        <span>{previews.length} of 5 images selected</span>
        {previews.length > 0 && <span className="text-amber-700">First image = primary</span>}
      </div>
    </div>
  );
}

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
    features: [],
    tags: [],
    shipping: { insideDhaka: "", outsideDhaka: "" },
  });

  const [brands, setBrands] = useState(SEED_BRANDS);
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [customFieldValues, setCustomFieldValues] = useState({});

  const [newFeature, setNewFeature] = useState("");
  const [newTag, setNewTag] = useState("");

  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingImages, setIsUploadingImages] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // -------- Load brands from localStorage on mount --------
  useEffect(() => {
    setBrands(loadBrands());
  }, []);

  // -------- Persist brands whenever they change --------
  useEffect(() => {
    saveBrands(brands);
  }, [brands]);

  // -------- Fetch categories --------
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/categories?lite=1");
        const data = await res.json();
        if (!cancelled && data.success) {
          setCategories(data.data);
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
    setProductData((prev) => ({ ...prev, category: e.target.value }));
    setCustomFieldValues({});
  };

  const handleCustomFieldChange = (fieldName, value) => {
    setCustomFieldValues((prev) => ({ ...prev, [fieldName]: value }));
  };

  const handleShippingChange = (e) => {
    const { name, value } = e.target;
    setProductData((prev) => ({ ...prev, shipping: { ...prev.shipping, [name]: value } }));
  };

  const handleBrandChange = (value) => {
    setProductData((prev) => ({ ...prev, brand: value }));
  };

  const handleAddBrand = (newBrand) => {
    setBrands((prev) => [...prev, newBrand]);
  };

  // -------- Image upload --------
  const handleImageUpload = (files, fromCamera = false) => {
    setImageFiles((prev) => [...prev, ...files]);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews((prev) => [...prev, { file, preview: reader.result, id: Date.now() + Math.random() }]);
      };
      reader.readAsDataURL(file);
    });
    if (fromCamera) toast.success("Photo captured");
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

  const uploadImagesToImgBB = async (files) => {
    const apiKey = "f2f3f75de26957d089ecdb402788644c";
    return await Promise.all(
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
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    setIsSubmitting(true);

    try {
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
    <div className="min-h-screen bg-stone-50 ">
      <div className="max-w-5xl mx-auto px-4 py-6 sm:px-6 lg:px-8 md:py-8">
        {/* ====== HEADER ====== */}
        <div className="mb-6 md:mb-8">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-stone-500 hover:text-amber-700 mb-4"
          >
            <ArrowLeft className="h-3 w-3" />
            Back
          </button>
          <div className="flex items-center gap-4 mb-2">
            <div className="flex h-12 w-12 items-center justify-center bg-stone-900 text-amber-400 border border-stone-800 flex-shrink-0">
              <Package className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.3em] text-amber-700 mb-1 font-medium">Inventory Management</p>
              <h1 className="text-2xl md:text-3xl font-bold uppercase tracking-[0.1em] text-stone-900 truncate">
                Add Product<span className="text-amber-500">.</span>
              </h1>
            </div>
          </div>
          <p className="text-sm text-stone-500 max-w-2xl">
            Fields with <span className="text-amber-600">*</span> are required. Category-specific fields appear automatically.
          </p>
        </div>

        {showSuccess && (
          <div className="mb-6 bg-emerald-50 border border-emerald-200 px-4 py-3 flex items-center gap-3">
            <Check className="h-4 w-4 text-emerald-700" />
            <p className="text-sm text-emerald-700 font-medium">Product added! Redirecting...</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6" id="product-form">
          {/* ============ SECTION 1: BASIC INFO ============ */}
          <FormSection id="basic" icon={Package} title="Basic Information" description="Core product details">
            <div className="space-y-4 md:grid md:grid-cols-2 md:gap-5 md:space-y-0">
              <Field label="Product Name" htmlFor="name" required>
                <StyledInput id="name" name="name" value={productData.name} onChange={handleInputChange} placeholder="e.g. Heritage Automatic 42mm" required />
              </Field>

              <Field label="Brand" htmlFor="brand" hint="Tap + to add new">
                <BrandSelector
                  brands={brands}
                  value={productData.brand}
                  onChange={handleBrandChange}
                  onAddNew={handleAddBrand}
                />
              </Field>

              <Field label="Category" htmlFor="category" required>
                {categoriesLoading ? (
                  <div className="flex items-center gap-2 px-4 py-3.5 bg-stone-50 border border-stone-200 text-sm text-stone-400">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading categories...
                  </div>
                ) : categories.length === 0 ? (
                  <div className="px-4 py-3.5 bg-rose-50 border border-rose-200 text-sm text-rose-700">
                    No categories found. Create one in Manage Categories.
                  </div>
                ) : (
                  <StyledSelect value={productData.category} onChange={handleCategoryChange} placeholder="Select category">
                    {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
                  </StyledSelect>
                )}
                {selectedCategory?.customFields?.length > 0 && (
                  <p className="text-[10px] text-stone-400 mt-1.5">
                    {selectedCategory.customFields.length} category-specific field(s) below.
                  </p>
                )}
              </Field>

              <Field label="Product ID" htmlFor="id" hint="Auto if empty">
                <StyledInput id="id" name="id" value={productData.id} onChange={handleInputChange} placeholder="e.g. WAT025" />
              </Field>
            </div>
          </FormSection>

          {/* ============ SECTION 2: PRICING ============ */}
          <FormSection id="pricing" icon={DollarSign} title="Pricing & Inventory" description="Price, discount, stock">
            <div className="space-y-4 md:grid md:grid-cols-2 md:lg:grid-cols-4 md:gap-5 md:space-y-0">
              <Field label="Base Price (৳)" htmlFor="price" required>
                <input
                  id="price"
                  name="price"
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  min="0"
                  value={productData.price}
                  onChange={handleInputChange}
                  placeholder="0.00"
                  required
                  className={inputCls}
                />
              </Field>
              <Field label="Discount (%)" htmlFor="discount">
                <input
                  id="discount"
                  name="discount"
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  min="0"
                  max="100"
                  value={productData.discount}
                  onChange={handleInputChange}
                  placeholder="0"
                  className={inputCls}
                />
              </Field>
              <Field label="Final Price (৳)" htmlFor="finalPrice" hint="Auto">
                <input
                  id="finalPrice"
                  name="finalPrice"
                  type="text"
                  value={productData.finalPrice}
                  readOnly
                  placeholder="0.00"
                  className={cn(inputCls, "bg-stone-100 cursor-not-allowed")}
                />
              </Field>
              <Field label="Stock" htmlFor="stock" required>
                <input
                  id="stock"
                  name="stock"
                  type="number"
                  inputMode="numeric"
                  min="0"
                  value={productData.stock}
                  onChange={handleInputChange}
                  placeholder="0"
                  required
                  className={inputCls}
                />
              </Field>
            </div>
          </FormSection>

          {/* ============ SECTION 3: VISUALS ============ */}
          <FormSection id="visuals" icon={Palette} title="Images & Details" description="Upload photos and set attributes">
            <div className="space-y-5">
              <Field label="Product Images" hint={`${imagePreviews.length}/5 selected`}>
                <ImageUploader
                  previews={imagePreviews}
                  onUpload={handleImageUpload}
                  onRemove={removeImage}
                />
              </Field>

              <div className="space-y-4 md:grid md:grid-cols-2 md:gap-5 md:space-y-0">
                <Field label="Color">
                  <StyledSelect value={productData.color} onChange={(e) => setProductData((p) => ({ ...p, color: e.target.value }))} placeholder="Select color">
                    {COLORS.map((c) => <option key={c} value={c}>{c}</option>)}
                  </StyledSelect>
                </Field>
                <Field label="Rating">
                  <StyledSelect value={productData.rating.toString()} onChange={(e) => setProductData((p) => ({ ...p, rating: parseFloat(e.target.value) }))}>
                    <option value="0">No rating</option>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>{n} Star{n > 1 ? "s" : ""}</option>
                    ))}
                  </StyledSelect>
                </Field>
              </div>

              <Field label="Description" htmlFor="description" required>
                <StyledTextarea id="description" name="description" value={productData.description} onChange={handleInputChange} placeholder="Brief description of the product..." rows={4} required />
              </Field>
            </div>
          </FormSection>

          {/* ============ SECTION 4: FEATURES & TAGS ============ */}
          <FormSection id="tags" icon={Tag} title="Features & Tags" description="Highlights and discoverability">
            <div className="space-y-5">
              <Field label="Features">
                <div className="flex gap-2 mb-3">
                  <StyledInput
                    value={newFeature}
                    onChange={(e) => setNewFeature(e.target.value)}
                    placeholder="Add feature (e.g. Waterproof)"
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addFeature())}
                  />
                  <button
                    type="button"
                    onClick={addFeature}
                    className="px-4 py-3.5 bg-stone-900 text-white text-xs font-semibold uppercase tracking-[0.15em] hover:bg-amber-500 hover:text-stone-900 flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Add</span>
                  </button>
                </div>
                {productData.features.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {productData.features.map((f, i) => <TagChip key={i} label={f} onRemove={() => removeFeature(i)} variant="amber" />)}
                  </div>
                ) : <p className="text-xs text-stone-400 italic">No features added.</p>}
              </Field>

              <Field label="Tags" hint="Search & filtering">
                <div className="flex gap-2 mb-3">
                  <StyledInput
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    placeholder="Add tag (e.g. summer, best-seller)"
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())}
                  />
                  <button
                    type="button"
                    onClick={addTag}
                    className="px-4 py-3.5 bg-stone-900 text-white text-xs font-semibold uppercase tracking-[0.15em] hover:bg-amber-500 hover:text-stone-900 flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Add</span>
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

          {/* ============ SECTION 5: CATEGORY-SPECIFIC ============ */}
          <FormSection
            id="custom"
            icon={Layers}
            title="Category Details"
            description={selectedCategory ? `Fields for "${selectedCategory.name}"` : "Select a category first"}
          >
            {!selectedCategory ? (
              <p className="text-sm text-stone-500 italic">Select a category above to see its specific fields.</p>
            ) : !selectedCategory.customFields || selectedCategory.customFields.length === 0 ? (
              <p className="text-sm text-stone-500 italic">
                No custom fields for "{selectedCategory.name}". Add some in Manage Categories.
              </p>
            ) : (
              <div className="space-y-4 md:grid md:grid-cols-2 md:gap-5 md:space-y-0">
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
          <FormSection id="shipping" icon={Truck} title="Shipping" description="Delivery charges (৳)">
            <div className="space-y-4 md:grid md:grid-cols-2 md:gap-5 md:space-y-0">
              <Field label="Inside Dhaka (৳)" htmlFor="insideDhaka">
                <input
                  id="insideDhaka"
                  name="insideDhaka"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  value={productData.shipping.insideDhaka}
                  onChange={handleShippingChange}
                  placeholder="60"
                  className={inputCls}
                />
              </Field>
              <Field label="Outside Dhaka (৳)" htmlFor="outsideDhaka">
                <input
                  id="outsideDhaka"
                  name="outsideDhaka"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  value={productData.shipping.outsideDhaka}
                  onChange={handleShippingChange}
                  placeholder="120"
                  className={inputCls}
                />
              </Field>
            </div>
          </FormSection>

          {/* ===== DESKTOP SUBMIT (hidden on mobile) ===== */}
          <div className="hidden md:flex justify-end items-center gap-3 pt-2">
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
                  <><Loader2 className="h-4 w-4 animate-spin" /> Uploading...</>
                ) : (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</>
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

      {/* ===== MOBILE STICKY SUBMIT BAR ===== */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0c0904] border-t border-amber-900/40">
        <div
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background: "radial-gradient(circle at 50% 0%, rgba(217, 168, 79, 0.15), transparent 70%)",
          }}
        />
        <div className="relative z-10 px-4 py-3 flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="flex items-center justify-center gap-1.5 py-3 px-4 border border-amber-700/40 text-amber-100 text-[11px] font-semibold uppercase tracking-[0.15em]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
          <button
            type="submit"
            form="product-form"
            disabled={isSubmitting || isUploadingImages || showSuccess || categoriesLoading}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-amber-500 text-stone-900 text-[11px] font-semibold uppercase tracking-[0.15em] disabled:bg-stone-700 disabled:text-stone-400 disabled:cursor-not-allowed transition-colors"
          >
            {isSubmitting ? (
              isUploadingImages ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Uploading...</>
              ) : (
                <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</>
              )
            ) : showSuccess ? (
              <><Check className="h-4 w-4" /> Added</>
            ) : (
              <>Add Product <ChevronRight className="h-4 w-4" /></>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}