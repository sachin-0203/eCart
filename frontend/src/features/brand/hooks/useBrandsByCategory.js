import { useEffect, useState } from "react";
import { getBrandImageUrl } from "../../admin/api/brandApi";
import { getBrandsByCategory } from "../api/brandApi";

export default function useBrandsByCategory(categorySlug) {
  const [brands, setBrands] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    const fetchBrands = async () => {
      try {
        setIsLoading(true);
        setError("");

        const response = await getBrandsByCategory(categorySlug, {
          signal,
        });

        if (!signal.aborted) {
          setBrands(
            response.map((brand) => ({
              ...brand,
              logo: getBrandImageUrl(brand.logo),
              link: `/shop/products?category=${encodeURIComponent(categorySlug)}&brand=${encodeURIComponent(brand.name)}`,
            })),
          );
        }
      } catch (err) {
        if (signal.aborted) return;

        setError(
          err.response?.data?.detail ||
          err.message ||
          "Failed to fetch brands."
        );
      } finally {
        if (!signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchBrands();

    return () => controller.abort();
  }, [categorySlug, reloadKey]);

  return {
    brands,
    isLoading,
    error,
    refetch: () => setReloadKey((key) => key + 1),
  };
}