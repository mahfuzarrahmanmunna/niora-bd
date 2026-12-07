// Remembers orders placed from this browser so guests can track them.
const KEY = "myOrderIds";

export function getMyOrderIds() {
  try {
    const ids = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(ids) ? ids : [];
  } catch {
    return [];
  }
}

export function rememberOrder(id) {
  const ids = getMyOrderIds().filter((saved) => saved !== id);
  localStorage.setItem(KEY, JSON.stringify([id, ...ids].slice(0, 30)));
}
