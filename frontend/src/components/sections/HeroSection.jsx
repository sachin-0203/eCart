import React from "react";
import { ShieldCheck, Star, Truck } from "lucide-react";
import ImageSlider from "../ui/ImageSlider";
import fashionImage from "../../assets/images/categories/footwearImg.jpg";
import styleImage from "../../assets/images/categories/homeImg.jpg";
import beautyImage from "../../assets/images/categories/beautyImg.jpg";
import useBanner from "../../features/banner/hooks/useBanner";

const slides = [
  {
    eyebrow: "New season, new style",
    title: "Find your next",
    highlight: "everyday favourite.",
    description:
      "Fresh fashion and footwear picks to make every day feel a little more you.",
    image: fashionImage,
    imageAlt: "New season footwear collection",
    action: "Shop the collection",
    to: "/shop/products",
  },
  {
    eyebrow: "Make room for better",
    title: "Little upgrades.",
    highlight: "A happier home.",
    description:
      "Discover thoughtful home essentials made for the way you live.",
    image: styleImage,
    imageAlt: "Home and living collection",
    action: "Explore home",
    to: "/shop/home-living",
  },
  {
    eyebrow: "Your feel-good edit",
    title: "A little glow,",
    highlight: "a lot of you.",
    description:
      "Find beauty favourites and everyday essentials picked just for you.",
    image: beautyImage,
    imageAlt: "Beauty collection",
    action: "Shop beauty",
    to: "/shop/beauty",
  },
];

const HeroSection = () => {
  const { banners, isLoading, error, refetch } = useBanner();
  const displayedSlides = banners.length ? banners : slides;

  return (
    <>
      {error && !isLoading && banners.length === 0 && (
        <div
          role="status"
          className="flex items-center justify-center gap-3 bg-amber-50 px-4 py-2 text-center text-sm text-amber-900"
        >
          Promotions could not be loaded. Showing featured collections.
          <button
            type="button"
            onClick={refetch}
            className="font-semibold underline underline-offset-2"
          >
            Retry
          </button>
        </div>
      )}
      <ImageSlider slides={displayedSlides} label="Featured collections" />
    </>
  );
};

export default HeroSection;
