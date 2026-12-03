import { useEffect, useState } from "react";

import CategoryLandingPage from "../catalog/CategoryLandingPage";
import wirelessHeadphonesImage from "../../assets/images/products/electronics/wireless-headphones.jpg";
import electronicsCategoryImage from "../../assets/images/categories/electronicImg.jpg";
import { getElectronicsProducts } from "./api/electronicsApi";

const makeProductLink = (category) =>
  `/shop/products?department=electronics&category=${encodeURIComponent(category)}`;

const heroSlides = [
  {
    eyebrow: "Tech for every day",
    title: "Make your",
    highlight: "day smarter.",
    description:
      "Discover audio, mobile accessories, and wearables made to fit right into your routine.",
    image: electronicsCategoryImage,
    imageAlt: "Everyday electronics and smart devices",
    action: "Shop electronics",
    to: "/shop/products?department=electronics",
  },
  {
    eyebrow: "Sound on the go",
    title: "Find your",
    highlight: "everyday sound.",
    description:
      "Enjoy your favourite playlists with comfortable wireless audio essentials.",
    image: wirelessHeadphonesImage,
    imageAlt: "Wireless headphones",
    action: "Explore audio",
    to: makeProductLink("Audio"),
  },
];

export default function ElectronicHomepage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    const fetchElectronicsProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getElectronicsProducts({
          signal: controller.signal,
        });

        if (active) {
          setProducts(response);
        }
      } catch (err) {
        if (err.code === "ERR_CANCELED" || err.name === "CanceledError") {
          return;
        }

        if (active) {
          setError(
            err.response?.data?.detail ||
              err.message ||
              "Failed to fetch electronics products.",
          );
        }
      } finally {
        if (active && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchElectronicsProducts();

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  if (loading) {
    return <p className="p-6">Loading electronics products...</p>;
  }

  if (error) {
    return (
      <div className="p-6" role="alert">
        <p>{error}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-3 rounded bg-black px-4 py-2 text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <CategoryLandingPage
      title="Electronics"
      categorySlug="electronics"
      description="Useful tech and everyday devices to keep you connected."
      heroSlides={heroSlides}
      products={products}
    />
  );
}
