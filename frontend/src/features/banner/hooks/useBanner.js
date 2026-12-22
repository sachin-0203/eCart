import { useCallback, useEffect, useState } from "react";
import {
  getBannerByCategory,
  getBannerImageUrl,
  getBanners,
} from "../api/bannerApi";

export default function useBanner(categorySlug) {
  const [banners, setBanners] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    const loadBanners = async () => {
      setIsLoading(true);
      setError("");
      setBanners([]);

      try {
        const data = categorySlug
          ? await getBannerByCategory(categorySlug, { signal })
          : await getBanners({ signal });
        if (!signal.aborted) {
          setBanners(
            data.map((banner) => ({
              id: banner.id,
              eyebrow: banner.eyebrow,
              title: banner.title,
              highlight: banner.highlight,
              description: banner.description,
              image: getBannerImageUrl(banner.image),
              imageAlt: banner.image_alt || banner.title,
              action: banner.action_text,
              to: banner.target_url,
            })),
          );
        }
      } catch (loadError) {
        if (!signal.aborted) {
          setError(loadError.message || "Failed to load banners.");
        }
      } finally {
        if (!signal.aborted) setIsLoading(false);
      }
    };

    loadBanners();
    return () => controller.abort();
  }, [categorySlug, reloadKey]);

  const refetch = useCallback(() => {
    setReloadKey((key) => key + 1);
  }, []);

  return { banners, isLoading, error, refetch };
}

export function useBannerByCategory(categorySlug) {
  return useBanner(categorySlug);
}
