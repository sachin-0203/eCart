import React from "react";
import { ShoppingBag, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { getProductImage } from "../../features/admin/api/productApi";

export default function MainProductCard({ product }) {
  const { addToCart } = useCart();

  const discount =
    product.discountPercentage ??
    (product.oldPrice && product.price
      ? Math.round(
          ((product.oldPrice - product.price) / product.oldPrice) * 100,
        )
      : 0);
  const reviewCount =
    product.reviewsCount ??
    (Array.isArray(product.reviews) ? product.reviews.length : product.reviews);
  const badge =
    product.badge ??
    (product.bestseller
      ? "Best seller"
      : product.rating >= 4.8
        ? "Customer choice"
        : discount >= 40
          ? "High value"
          : product.featured
            ? "Featured"
            : null);
  const productUrl = `/shop/products-details?category=${encodeURIComponent(
    product.category_name ?? product.category,
  )}&slug=${encodeURIComponent(product.slug)}`;

  const handleAddToCart = () => {
    addToCart(product);
  };

  return (
    <article className="group overflow-hidden rounded-xl border border-border-color/80 bg-white shadow-sm hover:shadow-md">
      <Link
        to={productUrl}
        className="relative block aspect-square overflow-hidden bg-surface"
      >
        <img
          src={getProductImage(product)}
          alt={product.title}
          loading="lazy"
          className="h-full w-full object-cover"
        />

        {badge && (
          <span className="absolute left-2 top-2 rounded-full bg-primary px-2 py-1 text-[9px] font-semibold text-white shadow-sm">
            {badge}
          </span>
        )}

        {discount > 0 && (
          <span className="absolute right-2 top-2 rounded-full bg-red-600 px-2 py-1 text-[9px] font-bold text-white shadow-sm">
            {discount}% OFF
          </span>
        )}
      </Link>

      <div className="space-y-2 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[10px] font-medium text-secondary">
            {product.category_name ?? product.category}
          </span>

          {product.rating != null && (
            <span className="flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2 py-1 text-[10px] font-semibold text-text-primary">
              <Star size={11} className="fill-amber-400 text-amber-400" />
              {product.rating}
            </span>
          )}
        </div>

        <div className="min-h-9">
          <Link to={productUrl} className="block">
            <h3 className="line-clamp-2 text-sm font-semibold leading-snug tracking-tight text-text-primary group-hover:text-secondary">
              {product.title}
            </h3>
          </Link>
        </div>

        <div className="flex min-h-7 items-center justify-between gap-1 border-t border-border-color/70 pt-1">
          <div className="flex flex-wrap items-baseline gap-1">
            <span className="text-sm font-bold text-text-primary">
              ₹{product.price}
            </span>

            {product.oldPrice > product.price && (
              <span className="text-[10px] text-text-secondary line-through">
                ₹{product.oldPrice}
              </span>
            )}
          </div>

          {reviewCount != null && (
            <span className="shrink-0 text-[10px] text-text-secondary">
              ({reviewCount})
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleAddToCart}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-primary/15 bg-primary/[0.06] px-3 py-2 text-[11px] font-semibold text-primary hover:border-primary hover:bg-primary hover:text-white focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
        >
          <ShoppingBag size={13} />
          Add to bag
        </button>
      </div>
    </article>
  );
}