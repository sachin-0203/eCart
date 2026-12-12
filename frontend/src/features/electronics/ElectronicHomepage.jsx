import CategoryLandingPage from "../catalog/CategoryLandingPage";

import wirelessHeadphonesImage from "../../assets/images/products/electronics/wireless-headphones.jpg";
import electronicsCategoryImage from "../../assets/images/categories/electronicImg.jpg";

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
  return (
    <CategoryLandingPage
      title="Electronics"
      categorySlug="electronics"
      description="Useful tech and everyday devices to keep you connected."
      heroSlides={heroSlides}
    />
  );
}
