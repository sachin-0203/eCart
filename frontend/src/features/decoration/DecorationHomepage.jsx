import CategoryLandingPage from "../catalog/CategoryLandingPage";
import decorationProducts from "../../data/decorationData";
import homeDecorImage from "../../assets/images/products/home/home-decor.jpg";
import decorationCategoryImage from "../../assets/images/categories/decorationImg.jpg";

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
  return (
    <CategoryLandingPage
      title="Decoration"
      categorySlug="decoration"
      description="Finishing touches and thoughtful accents to make a space yours."
      heroSlides={heroSlides}
      products={decorationProducts}
    />
  );
}
