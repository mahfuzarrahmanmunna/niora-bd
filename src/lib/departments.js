// The shop's departments, in display order. A product belongs to the first
// department whose name or alias matches its category; anything else is trendy.
export const DEPARTMENTS = [
  { name: "Watches", aliases: ["watch", "smart watch", "smart watches"] },
  { name: "Gadgets", aliases: ["gadget", "electronics", "electronic"] },
  { name: "Home & Kitchen", aliases: ["home", "kitchen", "home essentials"] },
  { name: "Water Heater", aliases: ["water heaters", "heater", "electric kettle"] },
  { name: "Winter Essentials", aliases: ["winter", "winter collection"] },
  { name: "More Trendy Items", aliases: ["trendy", "trendy items"] },
];

const FALLBACK = DEPARTMENTS[DEPARTMENTS.length - 1].name;

export const DEPARTMENT_NAMES = DEPARTMENTS.map((d) => d.name);

export function departmentOf(category) {
  const key = String(category ?? "").trim().toLowerCase();
  const match = DEPARTMENTS.find((d) => d.name.toLowerCase() === key || d.aliases.includes(key));
  return match ? match.name : FALLBACK;
}

// `selected` is a department name, or a raw product category from an older link.
export function matchesCategory(product, selected) {
  const key = selected.trim().toLowerCase();
  const department = DEPARTMENT_NAMES.find((name) => name.toLowerCase() === key);
  return department
    ? departmentOf(product.category) === department
    : String(product.category ?? "").trim().toLowerCase() === key;
}

export const departmentSlug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export const departmentFromSlug = (slug) => DEPARTMENT_NAMES.find((name) => departmentSlug(name) === slug);

export const categoryHref = (name) => `/shop/${departmentSlug(name)}`;
