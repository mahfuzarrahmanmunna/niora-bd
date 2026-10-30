"use client";

import { useQuery } from "@tanstack/react-query";

export function useProductCatalog() {
  return useQuery({
    queryKey: ["productCatalog"],
    queryFn: async () => {
      const response = await fetch("/api/products");
      if (!response.ok) {
        throw new Error("Failed to fetch products");
      }

      const result = await response.json();
      if (!result.success || !Array.isArray(result.data)) {
        throw new Error("Invalid product catalog response");
      }

      return result.data;
    },
  });
}
