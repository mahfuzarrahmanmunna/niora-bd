'use client';
import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { Plus, Trash2, ChevronUp, ChevronDown, X, Settings2 } from 'lucide-react';

// Field types supported by the dynamic product form
const FIELD_TYPES = [
  { value: 'text', label: 'Text' },
  { value: 'number', label: 'Number' },
  { value: 'select', label: 'Dropdown' },
  { value: 'textarea', label: 'Long Text' },
  { value: 'boolean', label: 'Yes / No' },
  { value: 'color', label: 'Color' },
];

// Generate a stable unique id for each field
const generateId = () =>
  `field_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

// Convert a human label ("Case Material") into a slug field name ("caseMaterial")
const slugify = (label) =>
  (label || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .trim()
    .split(/\s+/)
    .map((word, i) => (i === 0 ? word : word.charAt(0).toUpperCase() + word.slice(1)))
    .join('');

const emptyForm = {
  name: '',
  description: '',
  image: '',
  customFields: [],
};

const emptyField = () => ({
  id: generateId(),
  label: '',
  name: '',
  type: 'text',
  required: false,
  options: [],        // for select type
  placeholder: '',
  defaultValue: '',
  unit: '',           // e.g. "mm", "ATM"
  helpText: '',
});

export default function ManageCategories() {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState(emptyForm);
  const [editingCategory, setEditingCategory] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [expandedFieldId, setExpandedFieldId] = useState(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  // ============ FETCH ============
  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories');
      const data = await response.json();

      let categoriesData;
      if (Array.isArray(data.data)) {
        categoriesData = data.data;
      } else if (data.data && data.data.data && Array.isArray(data.data.data)) {
        categoriesData = data.data.data;
      }

      // Normalise: ensure every category has a customFields array
      const normalised = (categoriesData || []).map((c) => ({
        ...c,
        customFields: Array.isArray(c.customFields) ? c.customFields : [],
      }));

      setCategories(normalised);
      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching categories:', error);
      toast.error('Failed to fetch categories');
      setIsLoading(false);
    }
  };

  // ============ SUBMIT ============
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate custom fields before submitting
    for (const field of formData.customFields) {
      if (!field.label.trim()) {
        toast.error('Every custom field needs a label');
        return;
      }
      if (!field.name.trim()) {
        // Auto-generate name from label if user left it blank
        field.name = slugify(field.label);
      }
      if (field.type === 'select' && field.options.filter((o) => o.trim()).length < 2) {
        toast.error(`Dropdown field "${field.label}" needs at least 2 options`);
        return;
      }
    }

    // Strip empty options from select fields
    const cleanedFields = formData.customFields.map((f) => ({
      ...f,
      options: f.type === 'select' ? f.options.filter((o) => o.trim()) : [],
    }));

    setIsSubmitting(true);

    try {
      const url = editingCategory
        ? `/api/categories/${editingCategory.id}`
        : '/api/categories';
      const method = editingCategory ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          customFields: cleanedFields,
        }),
      });

      if (response.ok) {
        toast.success(
          `Category ${editingCategory ? 'updated' : 'created'} successfully`
        );
        setFormData(emptyForm);
        setEditingCategory(null);
        setExpandedFieldId(null);
        fetchCategories();
      } else {
        const err = await response.json().catch(() => ({}));
        toast.error(err.message || 'Failed to save category');
      }
    } catch (error) {
      console.error('Error saving category:', error);
      toast.error('Failed to save category');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ============ EDIT ============
  const handleEdit = (category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      description: category.description || '',
      image: category.image || '',
      // Deep-clone so editing doesn't mutate the table state
      customFields: (category.customFields || []).map((f) => ({
        ...f,
        options: Array.isArray(f.options) ? [...f.options] : [],
      })),
    });
    setExpandedFieldId(null);
    // Scroll to form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ============ DELETE ============
  const handleDelete = async (id) => {
    if (
      window.confirm(
        'Are you sure you want to delete this category? Custom field definitions will also be lost.'
      )
    ) {
      try {
        const response = await fetch(`/api/categories/${id}`, { method: 'DELETE' });
        if (response.ok) {
          toast.success('Category deleted successfully');
          fetchCategories();
        } else {
          toast.error('Failed to delete category');
        }
      } catch (error) {
        console.error('Error deleting category:', error);
        toast.error('Failed to delete category');
      }
    }
  };

  // ============ CUSTOM FIELD CRUD ============
  const addField = () => {
    const field = emptyField();
    setFormData((prev) => ({
      ...prev,
      customFields: [...prev.customFields, field],
    }));
    setExpandedFieldId(field.id);
  };

  const removeField = (fieldId) => {
    setFormData((prev) => ({
      ...prev,
      customFields: prev.customFields.filter((f) => f.id !== fieldId),
    }));
    if (expandedFieldId === fieldId) setExpandedFieldId(null);
  };

  const updateField = (fieldId, key, value) => {
    setFormData((prev) => ({
      ...prev,
      customFields: prev.customFields.map((f) => {
        if (f.id !== fieldId) return f;
        const next = { ...f, [key]: value };
        // Auto-fill name when label changes & name is empty
        if (key === 'label' && !f.name) {
          next.name = slugify(value);
        }
        // Reset options when type changes away from select
        if (key === 'type' && value !== 'select') {
          next.options = [];
        }
        // Initialise options when switching to select
        if (key === 'type' && value === 'select' && (!f.options || f.options.length === 0)) {
          next.options = ['', ''];
        }
        return next;
      }),
    }));
  };

  const moveField = (fieldId, direction) => {
    setFormData((prev) => {
      const fields = [...prev.customFields];
      const idx = fields.findIndex((f) => f.id === fieldId);
      if (idx === -1) return prev;
      const newIdx = idx + direction;
      if (newIdx < 0 || newIdx >= fields.length) return prev;
      [fields[idx], fields[newIdx]] = [fields[newIdx], fields[idx]];
      return { ...prev, customFields: fields };
    });
  };

  // ============ OPTION CRUD (for select fields) ============
  const addOption = (fieldId) => {
    setFormData((prev) => ({
      ...prev,
      customFields: prev.customFields.map((f) =>
        f.id === fieldId ? { ...f, options: [...f.options, ''] } : f
      ),
    }));
  };

  const updateOption = (fieldId, index, value) => {
    setFormData((prev) => ({
      ...prev,
      customFields: prev.customFields.map((f) =>
        f.id === fieldId
          ? { ...f, options: f.options.map((opt, i) => (i === index ? value : opt)) }
          : f
      ),
    }));
  };

  const removeOption = (fieldId, index) => {
    setFormData((prev) => ({
      ...prev,
      customFields: prev.customFields.map((f) =>
        f.id === fieldId
          ? { ...f, options: f.options.filter((_, i) => i !== index) }
          : f
      ),
    }));
  };

  // ============ FILTER ============
  let filtered = categories;
  if (searchTerm) {
    filtered = filtered.filter(
      (category) =>
        (category.name && category.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (category.id && category.id.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }

  // ============ LOADING ============
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // ============ RENDER ============
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Manage Categories</h1>

      {/* ============ FORM CARD ============ */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h2 className="text-xl font-semibold mb-4">
          {editingCategory ? 'Edit Category' : 'Add New Category'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Basic fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category Name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Image URL
              </label>
              <input
                type="text"
                value={formData.image}
                onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows="2"
            />
          </div>

          {/* ============ CUSTOM FIELDS SECTION ============ */}
          <div className="border border-gray-200 rounded-md p-4 bg-gray-50">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                  <Settings2 className="h-4 w-4" />
                  Custom Fields
                  <span className="text-xs font-normal text-gray-500">
                    ({formData.customFields.length})
                  </span>
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Define extra fields that products in this category should have.
                  For a Watch category, you might add: Case Material, Movement,
                  Water Resistance, Case Diameter, etc.
                </p>
              </div>
              <button
                type="button"
                onClick={addField}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-md hover:bg-blue-100 transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Field
              </button>
            </div>

            {formData.customFields.length === 0 ? (
              <div className="text-center py-6 text-xs text-gray-500">
                No custom fields yet. Click <strong>Add Field</strong> to define
                one.
              </div>
            ) : (
              <div className="space-y-2">
                {formData.customFields.map((field, index) => {
                  const isExpanded = expandedFieldId === field.id;
                  return (
                    <div
                      key={field.id}
                      className="bg-white border border-gray-200 rounded-md"
                    >
                      {/* Field header row */}
                      <div className="flex items-center gap-2 p-3">
                        {/* Move buttons */}
                        <div className="flex flex-col">
                          <button
                            type="button"
                            onClick={() => moveField(field.id, -1)}
                            disabled={index === 0}
                            className="text-gray-400 hover:text-blue-600 disabled:opacity-30 disabled:cursor-not-allowed"
                            aria-label="Move up"
                          >
                            <ChevronUp className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveField(field.id, 1)}
                            disabled={index === formData.customFields.length - 1}
                            className="text-gray-400 hover:text-blue-600 disabled:opacity-30 disabled:cursor-not-allowed"
                            aria-label="Move down"
                          >
                            <ChevronDown className="h-3 w-3" />
                          </button>
                        </div>

                        {/* Expand toggle (shows field label or "Untitled") */}
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedFieldId(isExpanded ? null : field.id)
                          }
                          className="flex-1 text-left text-sm font-medium text-gray-800 hover:text-blue-600"
                        >
                          {field.label || (
                            <span className="text-gray-400 italic">Untitled field</span>
                          )}
                          <span className="ml-2 text-xs font-normal text-gray-400">
                            {FIELD_TYPES.find((t) => t.value === field.type)?.label}
                          </span>
                          {field.required && (
                            <span className="ml-2 text-xs text-red-500">*required</span>
                          )}
                        </button>

                        {/* Remove */}
                        <button
                          type="button"
                          onClick={() => removeField(field.id)}
                          className="text-gray-400 hover:text-red-600"
                          aria-label="Remove field"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      {/* Expanded editor */}
                      {isExpanded && (
                        <div className="border-t border-gray-100 p-3 space-y-3 bg-white">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {/* Label */}
                            <div>
                              <label className="block text-[10px] font-medium text-gray-600 uppercase tracking-wider mb-1">
                                Display Label
                              </label>
                              <input
                                type="text"
                                value={field.label}
                                onChange={(e) =>
                                  updateField(field.id, 'label', e.target.value)
                                }
                                placeholder="e.g. Case Material"
                                className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                              />
                            </div>

                            {/* Field name (slug) */}
                            <div>
                              <label className="block text-[10px] font-medium text-gray-600 uppercase tracking-wider mb-1">
                                Field Name (key in product data)
                              </label>
                              <input
                                type="text"
                                value={field.name}
                                onChange={(e) =>
                                  updateField(field.id, 'name', e.target.value)
                                }
                                placeholder="auto-generated from label"
                                className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded font-mono focus:outline-none focus:ring-1 focus:ring-blue-500"
                              />
                            </div>

                            {/* Type */}
                            <div>
                              <label className="block text-[10px] font-medium text-gray-600 uppercase tracking-wider mb-1">
                                Field Type
                              </label>
                              <select
                                value={field.type}
                                onChange={(e) =>
                                  updateField(field.id, 'type', e.target.value)
                                }
                                className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                              >
                                {FIELD_TYPES.map((t) => (
                                  <option key={t.value} value={t.value}>
                                    {t.label}
                                  </option>
                                ))}
                              </select>
                            </div>

                            {/* Unit (for number fields) */}
                            {field.type === 'number' && (
                              <div>
                                <label className="block text-[10px] font-medium text-gray-600 uppercase tracking-wider mb-1">
                                  Unit (optional)
                                </label>
                                <input
                                  type="text"
                                  value={field.unit}
                                  onChange={(e) =>
                                    updateField(field.id, 'unit', e.target.value)
                                  }
                                  placeholder="e.g. mm, ATM, g"
                                  className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                                />
                              </div>
                            )}

                            {/* Placeholder */}
                            {field.type !== 'boolean' && field.type !== 'select' && (
                              <div>
                                <label className="block text-[10px] font-medium text-gray-600 uppercase tracking-wider mb-1">
                                  Placeholder (optional)
                                </label>
                                <input
                                  type="text"
                                  value={field.placeholder}
                                  onChange={(e) =>
                                    updateField(field.id, 'placeholder', e.target.value)
                                  }
                                  placeholder="e.g. Stainless Steel"
                                  className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                                />
                              </div>
                            )}

                            {/* Default value */}
                            {field.type !== 'boolean' && field.type !== 'select' && (
                              <div>
                                <label className="block text-[10px] font-medium text-gray-600 uppercase tracking-wider mb-1">
                                  Default Value (optional)
                                </label>
                                <input
                                  type="text"
                                  value={field.defaultValue}
                                  onChange={(e) =>
                                    updateField(field.id, 'defaultValue', e.target.value)
                                  }
                                  className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                                />
                              </div>
                            )}
                          </div>

                          {/* Required toggle */}
                          <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={field.required}
                              onChange={(e) =>
                                updateField(field.id, 'required', e.target.checked)
                              }
                              className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            Required field
                          </label>

                          {/* Help text */}
                          <div>
                            <label className="block text-[10px] font-medium text-gray-600 uppercase tracking-wider mb-1">
                              Help Text (shown to product editors, optional)
                            </label>
                            <input
                              type="text"
                              value={field.helpText}
                              onChange={(e) =>
                                updateField(field.id, 'helpText', e.target.value)
                              }
                              placeholder="e.g. Enter the case material like Stainless Steel, Titanium, etc."
                              className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                            />
                          </div>

                          {/* Options editor (only for select) */}
                          {field.type === 'select' && (
                            <div className="bg-gray-50 p-3 rounded border border-gray-200">
                              <div className="flex items-center justify-between mb-2">
                                <label className="text-[10px] font-medium text-gray-600 uppercase tracking-wider">
                                  Dropdown Options
                                </label>
                                <button
                                  type="button"
                                  onClick={() => addOption(field.id)}
                                  className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800"
                                >
                                  <Plus className="h-3 w-3" />
                                  Add Option
                                </button>
                              </div>
                              <div className="space-y-1.5">
                                {field.options.map((opt, i) => (
                                  <div key={i} className="flex items-center gap-2">
                                    <input
                                      type="text"
                                      value={opt}
                                      onChange={(e) =>
                                        updateOption(field.id, i, e.target.value)
                                      }
                                      placeholder={`Option ${i + 1}`}
                                      className="flex-1 px-2.5 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => removeOption(field.id, i)}
                                      className="text-gray-400 hover:text-red-600"
                                      aria-label="Remove option"
                                    >
                                      <X className="h-4 w-4" />
                                    </button>
                                  </div>
                                ))}
                                {field.options.length === 0 && (
                                  <p className="text-xs text-gray-500 italic">
                                    No options yet. Add at least 2.
                                  </p>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Submit + Cancel */}
          <div className="flex space-x-4 pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400"
            >
              {isSubmitting
                ? 'Saving...'
                : editingCategory
                ? 'Update Category'
                : 'Add Category'}
            </button>
            {editingCategory && (
              <button
                type="button"
                onClick={() => {
                  setEditingCategory(null);
                  setFormData(emptyForm);
                  setExpandedFieldId(null);
                }}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* ============ CATEGORIES TABLE ============ */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Categories</h2>
          <input
            type="text"
            placeholder="Search categories..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {filtered.length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            {searchTerm
              ? 'No categories found matching your search.'
              : 'No categories found.'}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Description
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Image
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Custom Fields
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filtered.map((category) => (
                  <tr key={category.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {category.name}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-500">
                        {category.description || '-'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {category.image ? (
                        <img
                          src={category.image}
                          alt={category.name}
                          className="h-10 w-10 rounded object-cover"
                        />
                      ) : (
                        <div className="h-10 w-10 bg-gray-200 rounded flex items-center justify-center">
                          <span className="text-xs text-gray-500">No img</span>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {category.customFields && category.customFields.length > 0 ? (
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {category.customFields.slice(0, 3).map((f) => (
                            <span
                              key={f.id || f.name}
                              className="inline-flex items-center px-2 py-0.5 text-[10px] font-medium bg-blue-50 text-blue-700 rounded border border-blue-200"
                            >
                              {f.label}
                            </span>
                          ))}
                          {category.customFields.length > 3 && (
                            <span className="text-[10px] text-gray-500 self-center">
                              +{category.customFields.length - 3} more
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400 italic">None</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleEdit(category)}
                        className="text-indigo-600 hover:text-indigo-900 mr-4"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(category.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}