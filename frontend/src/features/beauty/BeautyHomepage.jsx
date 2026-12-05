import { useEffect, useState } from "react";

import CategoryLandingPage from "../catalog/CategoryLandingPage";

import ecommerceData from "../../data/mock/allProduct";
import { filterProducts } from "../../utils/productFilters";

import antiAgingSerumImage from "../../assets/images/products/beauty/anti-aging-serum.jpg";
import beautyCategoryImage from "../../assets/images/categories/beautyImg.jpg";

import { getBeautyProducts } from "./api/beautyApi";

const makeProductLink = (category) =>
  `/shop/products?department=beauty&category=${encodeURIComponent(category)}`;

const heroSlides = [
  {
    eyebrow: "Your everyday glow",
    title: "A little care,",
    highlight: "a lot of confidence.",
    description:
      "Discover skincare, makeup, and haircare favourites for your daily routine.",
    image: beautyCategoryImage,
    imageAlt: "Beauty and skincare essentials",
    action: "Shop beauty",
    to: "/shop/products?department=beauty",
  },
  {
    eyebrow: "Care that feels good",
    title: "Find your",
    highlight: "new favourites.",
    description:
      "Explore thoughtful essentials to help you feel fresh, confident, and ready for the day.",
    image: antiAgingSerumImage,
    imageAlt: "Skincare serum and beauty products",
    action: "Explore skincare",
    to: makeProductLink("Skincare"),
  },
];

// const products = filterProducts(ecommerceData.ecommerceProducts, {
//   department: "beauty",
// });

export default function BeautyHomepage() {
  const [beautyProducts, setBeautyProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


    useEffect(() => {
    const controller = new AbortController();

    const fetchBeautyProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getBeautyProducts({
          signal: controller.signal,
        });

        setBeautyProducts(response);
      } catch (err) {
        if (
          err.code === "ERR_CANCELED" ||
          err.name === "CanceledError"
        ) {
          return;
        }

        setError(
          err.response?.data?.detail ||
            err.message ||
            "Failed to fetch beauty products."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchBeautyProduct();

    return () => controller.abort();
  }, []);

  if (loading) {
    return <p className="p-6">Loading beauty products...</p>;
  }

  if (error) {
    return (
      <div className="p-6" role="alert">
        <p>{error}</p>
        <button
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
      title="Beauty"
      categorySlug="beauty"
      description="Everyday care and beauty essentials, curated for your routine."
      heroSlides={heroSlides}
      products={beautyProducts}
    />
  );
}
