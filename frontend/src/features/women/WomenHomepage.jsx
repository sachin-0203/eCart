import { useEffect, useState } from "react";
import CategoryLandingPage from "../catalog/CategoryLandingPage";
import { getWomenProducts } from "./api/womenApi";

const heroSlides = [
  {
    eyebrow: "The new women's edit",
    title: "Style that feels",
    highlight: "like you.",
    description:
      "Discover considered everyday pieces, fresh silhouettes, and favourites for every occasion.",
    image: "/banner/women-banner-1.jpg",
    imageAlt: "Women's dress collection",
    action: "Shop women's collection",
    to: "/shop/products?department=women",
  },
  {
    eyebrow: "Made for sunny days",
    title: "A fresh look",
    highlight: "for the season.",
    description:
      "Light layers and easy outfits to bring a little sunshine to your wardrobe.",
    image: "/banner/women-banner-2.jpg",
    imageAlt: "Women's summer collection",
    action: "Shop summer styles",
    to: "/shop/products?department=women&category=dresses",
  },
  {
    eyebrow: "A moment to dress up",
    title: "Make an entrance.",
    highlight: "Stay unforgettable.",
    description:
      "Find occasion-ready looks with just the right amount of statement.",
    image: "/banner/women-banner-3.jpg",
    imageAlt: "Women's occasion wear collection",
    action: "Explore occasion wear",
    to: "/shop/products?department=women&category=dresses",
  },
];

export default function WomenHomepage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");
        setProducts(await getWomenProducts({ signal: controller.signal }));
      } catch (err) {
        if (err.code === "ERR_CANCELED" || err.name === "CanceledError") {
          return;
        }

        setError(err.message || "Failed to fetch women's products.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => controller.abort();
  }, []);

  if (loading) {
    return <p className="p-6" role="status">Loading women's products...</p>;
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
      title="Women"
      categorySlug="women"
      description="Everything you need for every part of their day."
      heroSlides={heroSlides}
      products={products}
    />
  );
}
