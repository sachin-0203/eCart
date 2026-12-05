import { useEffect, useState } from "react";
import {
  brandCollections,
} from "../../data/homeLivingData";
import CategoryLandingPage from "../catalog/CategoryLandingPage";
import { getHomeLivingProducts } from "./api/homeLivingApi";

import bedSheetImage from "../../assets/images/products/home/cotton-bed-sheet-set.jpg";
import curtainsImg from "../../assets/images/products/home/blackout-curtain-pair.jpg";
import cookwareImage from "../../assets/images/products/home/stainless-steel-spice-jar-set.jpg";

const heroSlides = [
  {
    eyebrow: "Comfort starts at home",
    title: "Make your bedroom",
    highlight: "a softer escape.",
    description:
      "Discover soft bedsheets and beautiful bedroom essentials designed to make every night more comfortable.",
    image: bedSheetImage,
    imageAlt: "Soft bedsheets and bedroom essentials",
    action: "Shop bedsheets",
    to: "/shop/products?department=home&category=bedsheets",
  },
  {
    eyebrow: "Style meets privacy",
    title: "Dress your windows",
    highlight: "beautifully.",
    description:
      "Explore stylish curtains that bring warmth, privacy, and personality to every room.",
    image: curtainsImg,
    imageAlt: "Stylish curtains for modern homes",
    action: "Shop curtains",
    to: "/shop/products?department=home&category=curtains",
  },
  {
    eyebrow: "Everyday cooking, elevated",
    title: "Cook with ease.",
    highlight: "Serve with love.",
    description:
      "Upgrade your cooking experience with dependable cookware made for everyday meals and special moments.",
    image: cookwareImage,
    imageAlt: "Cookware for everyday kitchen essentials",
    action: "Shop cookware",
    to: "/shop/products?department=home&category=cookware",
  },
];

const HomeLiving = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");
        setProducts(await getHomeLivingProducts({ signal: controller.signal }));
      } catch (err) {
        if (err.code === "ERR_CANCELED" || err.name === "CanceledError") {
          return;
        }

        setError(err.message || "Failed to fetch home products.");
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
    return <p className="p-6" role="status">Loading home products...</p>;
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
      title="Home"
      categorySlug="home-living"
      description="Everything you need for every part of your home."
      heroSlides={heroSlides}
      products={products}
      brandCollections={brandCollections}
    />
  );
};

export default HomeLiving;
