import { useEffect, useState } from "react";
import { getProductsByCategory } from "../api/productApi";

export default function useProductsByCategory(categorySlug) {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    const fetchProducts = async () => {
      try {
        setIsLoading(true);
        setError("");

        const response = await getProductsByCategory(categorySlug, {
          signal,
        });

        if (!signal.aborted) {
          setProducts(response || []);
        }
      } catch (err) {
        if (signal.aborted) return;

        setError(
          err.response?.data?.detail ||
          err.message ||
          "Failed to fetch products."
        );
      } finally {
        if (!signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchProducts();

    return () => controller.abort();
  }, [categorySlug]);

  return { products, isLoading, error };
}