"use client";
import { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  X,
  Upload,
  Package,
  DollarSign,
  Tag,
  Layers,
  Truck,
  ArrowLeft,
  Loader2,
  Check,
  ChevronRight,
  Plus,
  Trash2,
  Edit3,
  Search,
  Filter,
  AlertCircle,
  Boxes,
  TrendingDown,
  ArrowRight,
  Image as ImageIcon,
} from "lucide-react";

// ============ HELPERS ============
const cn = (...classes) => classes.filter(Boolean).join(" ");
const formatPrice = (val) =>
  typeof val === "string" ? parseFloat(val).toFixed(2) : (val || 0).toFixed(2);

// ============ STATIC REFERENCE DATA ============
const BRANDS = ["SunGuard", "Nike", "Adidas", "Zara", "H&M", "Cotton On", "MR Imperial"];
const COLORS = ["Red", "Blue", "Green", "Yellow", "Black", "White", "Pink", "Purple", "Orange", "Brown", "Gray", "Multi-color"];

// ============ STYLED INPUTS ============
const inputCls = "w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-none focus:outline-none focus:bg-white focus:border-amber-500 text-sm transition-all placeholder-stone-400";

const StyledInput = (props) => <input {...props} className={cn(inputCls, props.className)} />;
const StyledTextarea = (props) => <textarea {...props} className={cn(inputCls, "resize-none", props.className)} />;
const StyledSelect = ({ children, ...props }) => (
  <select {...props} className={cn(inputCls, "appearance-none cursor-pointer")}>
    {props.placeholder && <option value="">{props.placeholder}</option>}
    {children}
  </select>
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
      return wrap(<StyledTextarea value={value || ""} onChange={(e) => onChange(field.name, e.target.value)} placeholder={field.placeholder} rows={3} />);
    case "boolean":
      return (
        <div className="space-y-2">
          <label className="flex items-center gap-2 cursor-pointer text-sm text-stone-700">
            <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(field.name, e.target.checked)} className="h-4 w-4 text-amber-600 border-stone-300 rounded focus:ring-amber-500" />
            {field.label}{requiredMark}
          </label>
          {field.helpText && <p className="text-[10px] text-stone-400">{field.helpText}</p>}
        </div>
      );
    case "color":
      return wrap(
        <div className="flex items-center gap-2">
          <input type="color" value={value || "#000000"} onChange={(e) => onChange(field.name, e.target.value)} className="h-10 w-16 border border-stone-200 rounded-none cursor-pointer" />
          <input type="text" value={value || ""} onChange={(e) => onChange(field.name, e.target.value)} placeholder={field.placeholder || "#RRGGBB"} className={cn(inputCls, "flex-1")} />
        </div>
      );
    case "number":
      return wrap(
        <div className="flex items-stretch">
          <StyledInput type="number" value={value ?? ""} onChange={(e) => onChange(field.name, e.target.value === "" ? "" : parseFloat(e.target.value))} placeholder={field.placeholder} step="any" />
          {field.unit && <span className="inline-flex items-center px-3 bg-stone-100 border border-l-0 border-stone-200 text-xs text-stone-600">{field.unit}</span>}
        </div>
      );
    case "text":
    default:
      return wrap(<StyledInput type="text" value={value || ""} onChange={(e) => onChange(field.name, e.target.value)} placeholder={field.placeholder} />);
  }
};

// ============ STATS CARD ============
const StatCard = ({ icon: Icon, label, value, accent }) => (
  <div className="bg-white border border-stone-200 p-4 md:p-5 flex items-center gap-3">
    <div className={cn("flex h-10 w-10 md:h-11 md:w-11 items-center justify-center flex-shrink-0", accent || "bg-amber-50 text-amber-700 border border-amber-200")}>
      <Icon className="h-4 w-4 md:h-5 md:w-5" />
    </div>
    <div className="min-w-0">
      <p className="text-[10px] uppercase tracking-[0.25em] text-stone-500 mb-1">{label}</p>
      <p className="text-base md:text-lg font-semibold text-stone-900 tabular-nums">{value}</p>
    </div>
  </div>
);

// ============ EMPTY STATE ============
const EmptyState = ({ onAdd, hasFilters }) => (
  <div className="text-center py-16 px-6">
    <div className="w-20 h-20 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center mx-auto mb-6">
      <Package className="h-9 w-9 text-amber-400/60" />
    </div>
    <h3 className="text-lg font-semibold text-stone-900 mb-2">
      {hasFilters ? "No products match your filters" : "No products yet"}
    </h3>
    <p className="text-sm text-stone-500 mb-8 max-w-sm mx-auto">
      {hasFilters ? "Try adjusting your search or category filter." : "Add your first product to start building your inventory."}
    </p>
    {!hasFilters && (
      <button onClick={onAdd} className="inline-flex items-center gap-2 px-6 py-3 bg-amber-500 text-stone-900 text-xs font-semibold uppercase tracking-[0.2em] hover:bg-amber-400 transition-colors">
        <Plus className="h-4 w-4" />
        Add Product
      </button>
    )}
  </div>
);

// ============ MAIN COMPONENT ============
export default function ManageProducts() {
  const router = useRouter();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]); // full category objects with customFields
  const [isLoading, setIsLoading] = useState(true);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState("all");

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productToDelete, setProductToDelete] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingImages, setIsUploadingImages] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: "", brand: "", category: "", price: "", discount: "", finalPrice: "",
    color: "", description: "", rating: 0, stock: "",
    features: [], tags: [],
    shipping: { insideDhaka: "", outsideDhaka: "" },
    imageUrls: [],
    customAttributes: {},
  });

  // Image upload state (new files selected in modal)
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);

  // -------- Fetch products --------
  const fetchProducts = useCallback(async () => {
    try {
      const res = await fetch("/api/products?limit=5000");
      const data = await res.json();
      let productsData = [];
      if (data.success && Array.isArray(data.data)) productsData = data.data;
      else if (Array.isArray(data)) productsData = data;
      else if (data.data && Array.isArray(data.data)) productsData = data.data;

      // Normalise image fields
      const normalised = productsData.map((p) => ({
        ...p,
        imageUrls: Array.isArray(p.imageUrls) ? p.imageUrls
          : Array.isArray(p.images) ? p.images
          : p.imageUrl ? [p.imageUrl]
          : [],
        customAttributes: p.customAttributes || {},
      }));

      setProducts(normalised);
    } catch (err) {
      console.error("Error fetching products:", err);
      toast.error("Failed to fetch products");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // -------- Fetch categories (with customFields) --------
  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch("/api/categories?lite=1");
      const data = await res.json();
      if (data.success) setCategories(data.data);
    } catch (err) {
      console.error("Error fetching categories:", err);
    } finally {
      setCategoriesLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [fetchProducts, fetchCategories]);

  // -------- Derived: category names for filter dropdown --------
  const categoryNames = useMemo(
    () => categories.map((c) => c.name).filter(Boolean),
    [categories]
  );

  // -------- Derived: the category object selected in the modal --------
  const selectedModalCategory = useMemo(
    () => categories.find((c) => c.name === formData.category) || null,
    [categories, formData.category]
  );

  // -------- Stats --------
  const stats = useMemo(() => {
    const total = products.length;
    const outOfStock = products.filter((p) => p.stock <= 0).length;
    const lowStock = products.filter((p) => p.stock > 0 && p.stock <= 5).length;
    const categories = new Set(products.map((p) => p.category).filter(Boolean)).size;
    return { total, outOfStock, lowStock, categories };
  }, [products]);

  // -------- Filtering --------
  const filtered = useMemo(() => {
    let result = products;
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      result = result.filter((p) =>
        (p.name && p.name.toLowerCase().includes(q)) ||
        (p.brand && p.brand.toLowerCase().includes(q)) ||
        (p.category && p.category.toLowerCase().includes(q))
      );
    }
    if (selectedCategoryFilter !== "all") {
      result = result.filter((p) => p.category === selectedCategoryFilter);
    }
    return result;
  }, [products, searchTerm, selectedCategoryFilter]);

  // -------- Form helpers --------
  const resetForm = () => {
    setFormData({
      name: "", brand: "", category: "", price: "", discount: "", finalPrice: "",
      color: "", description: "", rating: 0, stock: "",
      features: [], tags: [],
      shipping: { insideDhaka: "", outsideDhaka: "" },
      imageUrls: [],
      customAttributes: {},
    });
    setImageFiles([]);
    setImagePreviews([]);
    setEditingProduct(null);
  };

  const openAddModal = () => {
    resetForm();
    // Auto-select first category if available
    if (categories.length > 0) {
      setFormData((prev) => ({ ...prev, category: categories[0].name }));
    }
    setIsModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name || "",
      brand: product.brand || "",
      category: product.category || "",
      price: product.price?.toString() || "",
      discount: product.discount?.toString() || "",
      finalPrice: product.finalPrice?.toString() || "",
      color: product.color || "",
      description: product.description || "",
      rating: product.rating || 0,
      stock: product.stock?.toString() || "",
      features: Array.isArray(product.features) ? product.features : [],
      tags: Array.isArray(product.tags) ? product.tags : [],
      shipping: {
        insideDhaka: product.shipping?.insideDhaka?.toString() || "",
        outsideDhaka: product.shipping?.outsideDhaka?.toString() || "",
      },
      imageUrls: Array.isArray(product.imageUrls) ? product.imageUrls : [],
      customAttributes: product.customAttributes || {},
    });
    setImageFiles([]);
    setImagePreviews([]);
    setIsModalOpen(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === "price" || name === "discount") {
      const price = name === "price" ? parseFloat(value) || 0 : parseFloat(formData.price) || 0;
      const discount = name === "discount" ? parseFloat(value) || 0 : parseFloat(formData.discount) || 0;
      const finalPrice = price * (1 - discount / 100);
      setFormData((prev) => ({ ...prev, finalPrice: finalPrice.toFixed(2) }));
    }
  };

  const handleCategoryChange = (e) => {
    const name = e.target.value;
    setFormData((prev) => ({ ...prev, category: name, customAttributes: {} }));
  };

  const handleCustomFieldChange = (fieldName, value) => {
    setFormData((prev) => ({
      ...prev,
      customAttributes: { ...prev.customAttributes, [fieldName]: value },
    }));
  };

  const handleShippingChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, shipping: { ...prev.shipping, [name]: value } }));
  };

  // -------- Image upload --------
  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    const totalImages = formData.imageUrls.length + imageFiles.length + files.length;
    if (totalImages > 5) {
      toast.error("Maximum 5 images total");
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

  const removeExistingImage = (index) => {
    setFormData((prev) => ({ ...prev, imageUrls: prev.imageUrls.filter((_, i) => i !== index) }));
  };

  const removeNewImage = (index) => {
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
    setImageFiles((prev) => prev.filter((_, i) => i !== index));
  };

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

  // -------- Submit (Add or Edit) --------
  const handleSubmit = async (e) => {
    e?.preventDefault();
    setIsSubmitting(true);

    try {
      // Validate required custom fields
      if (selectedModalCategory?.customFields) {
        for (const f of selectedModalCategory.customFields) {
          if (f.required && (formData.customAttributes[f.name] === undefined || formData.customAttributes[f.name] === "")) {
            toast.error(`"${f.label}" is required`);
            setIsSubmitting(false);
            return;
          }
        }
      }

      // Upload new images
      let newImageUrls = [];
      if (imageFiles.length > 0) {
        setIsUploadingImages(true);
        try {
          newImageUrls = await uploadImagesToImgBB(imageFiles);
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

      const allImageUrls = [...formData.imageUrls, ...newImageUrls];

      // Generate ID for new products
      let productId = formData.id;
      if (!editingProduct && !productId) {
        const prefix = (formData.category || "PRD").substring(0, 3).toUpperCase();
        productId = `${prefix}${Math.floor(1000 + Math.random() * 9000)}`;
      }

      const submissionData = {
        ...formData,
        id: editingProduct ? editingProduct.id : productId,
        imageUrls: allImageUrls,
        // Do NOT send `images` — the PUT route would try to re-upload as base64
        images: undefined,
        price: parseFloat(formData.price) || 0,
        discount: parseFloat(formData.discount) || 0,
        finalPrice: parseFloat(formData.finalPrice) || parseFloat(formData.price) || 0,
        stock: parseInt(formData.stock) || 0,
        rating: parseFloat(formData.rating) || 0,
        shipping: {
          insideDhaka: parseFloat(formData.shipping.insideDhaka) || 0,
          outsideDhaka: parseFloat(formData.shipping.outsideDhaka) || 0,
        },
        customAttributes: formData.customAttributes,
      };
      delete submissionData.images;

      const url = editingProduct
        ? `/api/products/${editingProduct._id || editingProduct.id}`
        : "/api/products";
      const method = editingProduct ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submissionData),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(`Product ${editingProduct ? "updated" : "added"}!`);
        setIsModalOpen(false);
        resetForm();
        fetchProducts();
      } else {
        toast.error(data.message || "Failed to save product");
      }
    } catch (err) {
      console.error(err);
      toast.error("Unexpected error");
    } finally {
      setIsSubmitting(false);
    }
  };

  // -------- Delete --------
  const handleDelete = (product) => {
    setProductToDelete(product);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!productToDelete) return;
    try {
      const res = await fetch(`/api/products/${productToDelete._id || productToDelete.id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Product deleted");
        fetchProducts();
        setIsDeleteModalOpen(false);
        setProductToDelete(null);
      } else {
        const data = await res.json();
        toast.error(data.message || "Failed to delete");
      }
    } catch (err) {
      toast.error("Failed to delete");
    }
  };

  // ============ LOADING ============
  if (isLoading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-amber-500" />
      </div>
    );
  }

  // ============ RENDER ============
  return (
    <div className="min-h-screen bg-stone-50">
      {/* ====== DARK GOLD BANNER ====== */}
      <div className="relative bg-[#0c0904] pt-20 md:pt-24 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 z-0" style={{
          background: "radial-gradient(circle at 20% 30%, rgba(217, 168, 79, 0.15), transparent 50%), radial-gradient(circle at 80% 70%, rgba(180, 130, 50, 0.1), transparent 55%)",
        }} />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-6 md:pb-10">
          <button onClick={() => router.back()} className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.25em] text-amber-300/70 hover:text-amber-200 mb-6 transition-colors">
            <ArrowLeft className="h-3.5 w-3.5" /> Back
          </button>
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] md:text-[11px] uppercase tracking-[0.25em] md:tracking-[0.3em] text-amber-400 mb-2">Inventory Management</p>
              <h1 className="text-3xl md:text-5xl font-semibold uppercase tracking-tight text-white">
                Manage Products<span className="text-amber-400">.</span>
              </h1>
            </div>
            <button onClick={openAddModal} className="hidden md:inline-flex items-center gap-2 px-5 py-3 bg-amber-500 text-stone-900 text-xs font-semibold uppercase tracking-[0.2em] hover:bg-amber-400 transition-colors flex-shrink-0">
              <Plus className="h-4 w-4" /> Add Product
            </button>
          </div>
        </div>
      </div>

      {/* ====== STATS ====== */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 -mt-4 md:-mt-6 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          <StatCard icon={Boxes} label="Total Products" value={stats.total} />
          <StatCard icon={Layers} label="Categories" value={stats.categories} />
          <StatCard icon={TrendingDown} label="Low Stock" value={stats.lowStock} accent="bg-orange-50 text-orange-700 border border-orange-200" />
          <StatCard icon={AlertCircle} label="Out of Stock" value={stats.outOfStock} accent="bg-rose-50 text-rose-700 border border-rose-200" />
        </div>
      </div>

      {/* ====== MAIN CONTENT ====== */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 md:py-10">
        <div className="bg-white border border-stone-200 overflow-hidden">
          {/* Toolbar */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 px-4 md:px-6 py-4 border-b border-stone-200 bg-stone-50/50">
            <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-stone-900">Products</h2>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search by name, brand..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full sm:w-64 pl-10 pr-3 py-2.5 bg-white border border-stone-200 rounded-none text-sm focus:outline-none focus:border-amber-500"
                />
              </div>
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400 pointer-events-none" />
                <select
                  value={selectedCategoryFilter}
                  onChange={(e) => setSelectedCategoryFilter(e.target.value)}
                  className="w-full sm:w-48 pl-10 pr-8 py-2.5 bg-white border border-stone-200 rounded-none text-sm focus:outline-none focus:border-amber-500 appearance-none cursor-pointer"
                >
                  <option value="all">All Categories</option>
                  {categoryNames.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <button onClick={openAddModal} className="md:hidden inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-amber-500 text-stone-900 text-xs font-semibold uppercase tracking-[0.15em]">
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
          </div>

          {/* Table / Cards */}
          {filtered.length === 0 ? (
            <EmptyState onAdd={openAddModal} hasFilters={Boolean(searchTerm || selectedCategoryFilter !== "all")} />
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="min-w-full divide-y divide-stone-200">
                  <thead className="bg-stone-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-500">Product</th>
                      <th className="px-6 py-3 text-left text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-500">Category</th>
                      <th className="px-6 py-3 text-left text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-500">Price</th>
                      <th className="px-6 py-3 text-left text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-500">Stock</th>
                      <th className="px-6 py-3 text-right text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-500">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-stone-200">
                    {filtered.map((product) => (
                      <tr key={product._id || product.id} className="hover:bg-amber-50/30 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div className="h-12 w-12 flex-shrink-0 bg-stone-100 border border-stone-200 overflow-hidden">
                              {product.imageUrls[0] ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={product.imageUrls[0]} alt={product.name} className="h-full w-full object-cover" />
                              ) : (
                                <div className="h-full w-full flex items-center justify-center"><ImageIcon className="h-4 w-4 text-stone-400" /></div>
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-medium text-stone-900 truncate max-w-xs">{product.name}</div>
                              <div className="text-xs text-stone-500">{product.brand}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-2 py-0.5 text-[10px] uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-200">{product.category}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-semibold text-stone-900 tabular-nums">৳{formatPrice(product.finalPrice || product.price)}</div>
                          {product.discount > 0 && (
                            <div className="text-[10px] text-stone-400 line-through tabular-nums">৳{formatPrice(product.price)}</div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {product.stock > 0 ? (
                            <span className={cn("text-xs font-semibold uppercase tracking-wider", product.stock <= 5 ? "text-orange-600" : "text-emerald-600")}>
                              {product.stock} {product.stock <= 5 ? "low" : "in stock"}
                            </span>
                          ) : (
                            <span className="text-xs font-semibold uppercase tracking-wider text-rose-600">Out of stock</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <button onClick={() => openEditModal(product)} className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-stone-600 hover:text-amber-700 hover:bg-amber-50 transition-colors">
                            <Edit3 className="h-3.5 w-3.5" /> Edit
                          </button>
                          <button onClick={() => handleDelete(product)} className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-stone-600 hover:text-rose-600 hover:bg-rose-50 transition-colors">
                            <Trash2 className="h-3.5 w-3.5" /> Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="md:hidden divide-y divide-stone-200">
                {filtered.map((product) => (
                  <div key={product._id || product.id} className="p-4 flex gap-3">
                    <div className="h-16 w-16 flex-shrink-0 bg-stone-100 border border-stone-200 overflow-hidden">
                      {product.imageUrls[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={product.imageUrls[0]} alt={product.name} className="h-full w-full object-cover" />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center"><ImageIcon className="h-5 w-5 text-stone-400" /></div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-stone-900">{product.name}</div>
                      <div className="text-xs text-stone-500 mb-1">{product.brand} · {product.category}</div>
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span className="text-sm font-semibold text-stone-900 tabular-nums">৳{formatPrice(product.finalPrice || product.price)}</span>
                          {product.stock > 0 ? (
                            <span className={cn("ml-2 text-[10px] font-semibold uppercase tracking-wider", product.stock <= 5 ? "text-orange-600" : "text-emerald-600")}>{product.stock} left</span>
                          ) : (
                            <span className="ml-2 text-[10px] font-semibold uppercase tracking-wider text-rose-600">Out</span>
                          )}
                        </div>
                        <div className="flex gap-1">
                          <button onClick={() => openEditModal(product)} className="p-2 text-stone-600 hover:text-amber-700 hover:bg-amber-50"><Edit3 className="h-4 w-4" /></button>
                          <button onClick={() => handleDelete(product)} className="p-2 text-stone-600 hover:text-rose-600 hover:bg-rose-50"><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* ============ PRODUCT MODAL ============ */}
      {isModalOpen && (
        <ProductModal
          isOpen={isModalOpen}
          onClose={() => { setIsModalOpen(false); resetForm(); }}
          onSubmit={handleSubmit}
          formData={formData}
          setFormData={setFormData}
          categories={categories}
          categoriesLoading={categoriesLoading}
          selectedModalCategory={selectedModalCategory}
          onCategoryChange={handleCategoryChange}
          onCustomFieldChange={handleCustomFieldChange}
          onInputChange={handleInputChange}
          onShippingChange={handleShippingChange}
          isSubmitting={isSubmitting}
          isUploadingImages={isUploadingImages}
          editingProduct={editingProduct}
          imageFiles={imageFiles}
          imagePreviews={imagePreviews}
          onImageUpload={handleImageUpload}
          onRemoveExistingImage={removeExistingImage}
          onRemoveNewImage={removeNewImage}
        />
      )}

      {/* ============ DELETE MODAL ============ */}
      {isDeleteModalOpen && (
        <DeleteConfirmModal
          productName={productToDelete?.name || ""}
          onCancel={() => { setIsDeleteModalOpen(false); setProductToDelete(null); }}
          onConfirm={confirmDelete}
        />
      )}
    </div>
  );
}

// ============ PRODUCT MODAL (Add/Edit) ============
function ProductModal({
  onClose, onSubmit, formData, setFormData, categories, categoriesLoading,
  selectedModalCategory, onCategoryChange, onCustomFieldChange, onInputChange,
  onShippingChange, isSubmitting, isUploadingImages, editingProduct,
  imageFiles, imagePreviews, onImageUpload, onRemoveExistingImage, onRemoveNewImage,
}) {
  return (
    // Outer div = scroll container. overflow-y-auto here, NOT on the modal.
    <div className="fixed inset-0 z-[100] bg-stone-950/70 backdrop-blur-sm overflow-y-auto">
      {/* Inner wrapper centers the modal horizontally + vertically when it's
          shorter than the viewport. When the modal is taller than the
          viewport, this wrapper grows and the outer div scrolls. */}
      <div className="min-h-full flex items-start md:items-center justify-center p-4">
        {/* The modal itself — no max-h, no overflow. Grows to fit content. */}
        <div className="bg-white w-full max-w-3xl my-auto">
          {/* Header sticks to the top of the OUTER scroll container */}
          <div className="sticky top-0 z-10 bg-[#0c0904] px-6 py-4 flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-amber-300/60 mb-0.5">
              {editingProduct ? "Editing" : "New"}
            </p>
            <h2 className="text-lg font-semibold text-white">
              {editingProduct ? "Edit Product" : "Add New Product"}
            </h2>
          </div>
          <button onClick={onClose} className="text-amber-100/70 hover:text-amber-300 p-2" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-6 space-y-6">
          {/* Basic info */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-stone-900 mb-4 flex items-center gap-2">
              <Package className="h-3.5 w-3.5 text-amber-600" /> Basic Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Product Name" required>
                <input name="name" value={formData.name} onChange={onInputChange} required className={inputCls} placeholder="Product name" />
              </Field>
              <Field label="Brand">
                <select name="brand" value={formData.brand} onChange={onInputChange} className={cn(inputCls, "appearance-none cursor-pointer")}>
                  <option value="">Select brand</option>
                  {BRANDS.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
              </Field>
              <Field label="Category" required>
                {categoriesLoading ? (
                  <div className="flex items-center gap-2 px-4 py-3 bg-stone-50 border border-stone-200 text-sm text-stone-400">
                    <Loader2 className="h-4 w-4 animate-spin" /> Loading categories...
                  </div>
                ) : (
                  <select value={formData.category} onChange={onCategoryChange} className={cn(inputCls, "appearance-none cursor-pointer")} required>
                    <option value="">Select category</option>
                    {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
                  </select>
                )}
              </Field>
              <Field label="Stock" required>
                <input name="stock" type="number" min="0" value={formData.stock} onChange={onInputChange} required className={inputCls} placeholder="0" />
              </Field>
            </div>
          </div>

          {/* Pricing */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-stone-900 mb-4 flex items-center gap-2">
              <DollarSign className="h-3.5 w-3.5 text-amber-600" /> Pricing
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Field label="Base Price (৳)" required>
                <input name="price" type="number" step="0.01" min="0" value={formData.price} onChange={onInputChange} required className={inputCls} placeholder="0.00" />
              </Field>
              <Field label="Discount (%)">
                <input name="discount" type="number" step="0.01" min="0" max="100" value={formData.discount} onChange={onInputChange} className={inputCls} placeholder="0" />
              </Field>
              <Field label="Final Price (৳)" hint="Auto">
                <input name="finalPrice" type="number" value={formData.finalPrice} readOnly className={cn(inputCls, "bg-stone-100 cursor-not-allowed")} />
              </Field>
            </div>
          </div>

          {/* Description */}
          <Field label="Description" required>
            <textarea name="description" value={formData.description} onChange={onInputChange} required rows={3} className={cn(inputCls, "resize-none")} placeholder="Brief product description..." />
          </Field>

          {/* Images */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-stone-900 mb-4 flex items-center gap-2">
              <ImageIcon className="h-3.5 w-3.5 text-amber-600" /> Images
            </h3>
            <div className="border-2 border-dashed border-stone-300 p-4 text-center bg-stone-50/50 hover:border-amber-400 transition-colors">
              <Upload className="h-8 w-8 mx-auto text-amber-600 mb-2" />
              <label className="cursor-pointer text-xs font-semibold uppercase tracking-wider text-amber-700 hover:text-amber-900">
                <span>Upload files</span>
                <input type="file" className="sr-only" accept="image/*" multiple onChange={onImageUpload} />
              </label>
              <p className="text-[10px] text-stone-400 mt-1">PNG, JPG up to 10MB · Max 5 total</p>
            </div>

            {/* Existing images */}
            {formData.imageUrls.length > 0 && (
              <div className="mt-3">
                <p className="text-[10px] uppercase tracking-wider text-stone-500 mb-2">Current ({formData.imageUrls.length})</p>
                <div className="grid grid-cols-4 md:grid-cols-5 gap-2">
                  {formData.imageUrls.map((url, i) => (
                    <div key={i} className="relative group">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt={`Img ${i + 1}`} className="h-16 w-full object-cover border border-stone-200" />
                      <button type="button" onClick={() => onRemoveExistingImage(i)} className="absolute -top-1 -right-1 h-5 w-5 bg-rose-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100">
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* New images */}
            {imagePreviews.length > 0 && (
              <div className="mt-3">
                <p className="text-[10px] uppercase tracking-wider text-stone-500 mb-2">New ({imagePreviews.length})</p>
                <div className="grid grid-cols-4 md:grid-cols-5 gap-2">
                  {imagePreviews.map((img, i) => (
                    <div key={img.id} className="relative group">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img.preview} alt={`New ${i + 1}`} className="h-16 w-full object-cover border border-amber-300" />
                      <button type="button" onClick={() => onRemoveNewImage(i)} className="absolute -top-1 -right-1 h-5 w-5 bg-rose-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100">
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Dynamic category-specific fields */}
          {selectedModalCategory && selectedModalCategory.customFields?.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-stone-900 mb-4 flex items-center gap-2">
                <Layers className="h-3.5 w-3.5 text-amber-600" /> {selectedModalCategory.name} Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedModalCategory.customFields.map((field) => (
                  <DynamicField
                    key={field.id || field.name}
                    field={field}
                    value={formData.customAttributes[field.name]}
                    onChange={onCustomFieldChange}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Shipping */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-stone-900 mb-4 flex items-center gap-2">
              <Truck className="h-3.5 w-3.5 text-amber-600" /> Shipping
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Inside Dhaka (৳)">
                <input name="insideDhaka" type="number" min="0" value={formData.shipping.insideDhaka} onChange={onShippingChange} className={inputCls} placeholder="60" />
              </Field>
              <Field label="Outside Dhaka (৳)">
                <input name="outsideDhaka" type="number" min="0" value={formData.shipping.outsideDhaka} onChange={onShippingChange} className={inputCls} placeholder="120" />
              </Field>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-stone-200">
            <button type="button" onClick={onClose} className="px-6 py-3 border border-stone-300 text-stone-700 text-xs font-semibold uppercase tracking-[0.2em] hover:bg-stone-100">
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting || isUploadingImages} className="inline-flex items-center gap-2 px-6 py-3 bg-stone-900 text-white text-xs font-semibold uppercase tracking-[0.2em] hover:bg-amber-500 hover:text-stone-900 disabled:bg-stone-300 disabled:cursor-not-allowed">
              {isSubmitting ? (
                isUploadingImages ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Uploading...</>
                ) : (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</>
                )
              ) : (
                <>{editingProduct ? "Update" : "Add"} <ChevronRight className="h-4 w-4" /></>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
    </div>
  );
}

// ============ FIELD WRAPPER ============
function Field({ label, required, hint, children }) {
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between">
        <label className="block text-[10px] uppercase tracking-[0.2em] text-stone-500 font-medium">
          {label}{required && <span className="text-amber-600 ml-1">*</span>}
        </label>
        {hint && <span className="text-[10px] text-stone-400">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

// ============ DELETE CONFIRM MODAL ============
function DeleteConfirmModal({ productName, onCancel, onConfirm }) {
  return (
    <div className="fixed inset-0 z-[100] bg-stone-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md">
        <div className="p-6 text-center">
          <div className="w-16 h-16 rounded-full bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto mb-4">
            <Trash2 className="h-7 w-7 text-rose-600" />
          </div>
          <p className="text-[10px] uppercase tracking-[0.25em] text-rose-700 mb-2">Confirm Delete</p>
          <h3 className="text-lg font-semibold text-stone-900 mb-2">Delete this product?</h3>
          <p className="text-sm text-stone-500 mb-6">
            <span className="font-medium text-stone-900">"{productName}"</span> will be permanently removed. This action cannot be undone.
          </p>
          <div className="flex gap-3">
            <button onClick={onCancel} className="flex-1 px-4 py-3 border border-stone-300 text-stone-700 text-xs font-semibold uppercase tracking-[0.2em] hover:bg-stone-100">
              Cancel
            </button>
            <button onClick={onConfirm} className="flex-1 px-4 py-3 bg-rose-600 text-white text-xs font-semibold uppercase tracking-[0.2em] hover:bg-rose-700">
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}