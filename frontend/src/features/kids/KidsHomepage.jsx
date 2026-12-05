import { useEffect, useState } from "react";
import CategoryLandingPage from "../catalog/CategoryLandingPage";
import { getKidsProducts } from "./api/kidsApi";

const heroSlides = [
  {
    eyebrow: "Big fun starts here",
    title: "Little looks.",
    highlight: "Big adventures.",
    description:
      "Find playful, comfy styles for school days, weekends, and everything in between.",
    image: "/banner/kids-banner-1.jpg",
    imageAlt: "Kids fashion collection",
    action: "Shop kids' collection",
    to: "/shop/products?department=kids",
  },
  {
    eyebrow: "Ready, set, play",
    title: "Made for moving.",
    highlight: "Built for fun.",
    description:
      "Comfy everyday outfits that are ready for every game, trip, and adventure.",
    image: "/banner/kids-banner-2.jpg",
    imageAlt: "Kids outdoor adventure collection",
    action: "Shop kids' outfits",
    to: "/shop/products?department=kids&category=topwear",
  },
  {
    eyebrow: "Everyday favourites",
    title: "Their new",
    highlight: "favourite fit.",
    description:
      "Meet soft tees, easy layers, and colourful essentials made for little personalities.",
    image: "/banner/kids-banner-3.jpg",
    imageAlt: "Kids topwear collection",
    action: "Explore topwear",
    to: "/shop/products?department=kids&category=topwear",
  },
];

export default function KidsHomepage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");
        setProducts(await getKidsProducts({ signal: controller.signal }));
      } catch (err) {
        if (err.code === "ERR_CANCELED" || err.name === "CanceledError") {
          return;
        }

        setError(err.message || "Failed to fetch kids' products.");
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
    return <p className="p-6" role="status">Loading kids' products...</p>;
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
      title="Kids"
      categorySlug="kids"
      description="Everything little ones need for every part of their day."
      heroSlides={heroSlides}
      products={products}
    />
  );
}
