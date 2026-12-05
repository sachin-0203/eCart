import { useEffect, useState } from "react";
import CategoryLandingPage from "../catalog/CategoryLandingPage";
import homeDecorImage from "../../assets/images/products/home/home-decor.jpg";
import decorationCategoryImage from "../../assets/images/categories/decorationImg.jpg";
import { getDecorationProducts } from "./api/decorationApi";

const heroSlides = [
  {
    eyebrow: "Make room for your style",
    title: "Bring your",
    highlight: "space to life.",
    description:
      "Refresh your home with decorative accents, soft furnishings, and warm ambient lighting.",
    image: decorationCategoryImage,
    imageAlt: "Home decoration and interior accents",
    action: "Shop decoration",
    to: "/shop/products?department=decoration",
  },
  {
    eyebrow: "Details make a difference",
    title: "Small touches.",
    highlight: "A fresh feeling.",
    description:
      "Explore easy ways to add warmth, colour, and personality to your favourite rooms.",
    image: homeDecorImage,
    imageAlt: "Decorative accents for the home",
    action: "Explore home accents",
    to: "/shop/products?department=decoration",
  },
];

export default function DecorationHomepage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");
        setProducts(await getDecorationProducts({ signal: controller.signal }));
      } catch (err) {
        if (err.code === "ERR_CANCELED" || err.name === "CanceledError") {
          return;
        }

        setError(err.message || "Failed to fetch decoration products.");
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
    return <p className="p-6" role="status">Loading decoration products...</p>;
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
      title="Decoration"
      categorySlug="decoration"
      description="Finishing touches and thoughtful accents to make a space yours."
      heroSlides={heroSlides}
      products={products}
    />
  );
}
