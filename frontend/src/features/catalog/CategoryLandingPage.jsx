import { useMemo, useState } from "react";

// ui
import ImageSlider from "../../components/ui/ImageSlider";
import CategoryCard from "../../components/ui/CategoryCard";
import ProductListing from "../../components/ui/ProductListing";
import BrandCard from "../../components/ui/BrandCard";

// hooks
import useCategoryBySlug from "../category/hooks/useCategoryBySlug";
import useBrandsByCategory from "../brand/hooks/useBrandsByCategory";
import { useBannerByCategory } from "../banner/hooks/useBanner";
import useProductsByCategory from "../product/hooks/useProductsByCategory";

// api
import { getCategoryImageUrl } from "../category/api/categoryApi";

// skeleton ui
import ProductGridSkeleton from "../../components/ui/ProductGridSkeleton";
import CategoryCardSkeleton from "../../components/ui/CategoryCardSkeleton";
import CategoryLandingPageSkeleton from "./CategoryLandingPageSkeleton";

export default function CategoryLandingPage({
  title,
  categorySlug,
  description,
  heroSlides = [],
}) {

  const {
    banners,
    isLoading: bannersLoading,
    error: bannersError,
    refetch: reloadBanners,
  } = useBannerByCategory(categorySlug);

  const {
    brands,
    isLoading: brandsLoading,
    error: brandsError,
    refetch: reloadBrands,
  } = useBrandsByCategory(categorySlug);

  const {
    category: rootCategory,
    isLoading,
    error: rootCategoryError,
    refetch: reloadRootCategory,
  } = useCategoryBySlug(categorySlug);

  const {
    products,
    isLoading: productsLoading,
    error: productsError,
  } = useProductsByCategory(categorySlug);

  const displayedSlides = banners.length ? banners : heroSlides;

  // Prepare categories for display
  const visibleCategories = useMemo(() => {
    return (rootCategory?.subcategories || [])
      .filter((category) => category.is_active !== false)
      .map((category) => ({
        ...category,
        image:
          getCategoryImageUrl(category.image) ||
          category.image ||
          "/images/category-placeholder.png",
        title: category.name || category.title,
        link: `/shop/products?category=${encodeURIComponent(category.slug)}`,
      }));
  }, [rootCategory]);

  if (isLoading) {
    return <CategoryLandingPageSkeleton />;
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      
      {bannersError && !bannersLoading && banners.length === 0 && (
        <div
          role="status"
          className="flex items-center justify-center gap-3 bg-amber-50 px-4 py-2 text-center text-sm text-amber-900"
        >
          {title} banners could not be loaded. Showing featured collections.
          <button
            type="button"
            onClick={reloadBanners}
            className="font-semibold underline underline-offset-2"
          >
            Retry
          </button>
        </div>
      )}
      <ImageSlider
        slides={displayedSlides}
        label={`${title} featured collection`}
      />

      {/* Categories Section */}
      <section className="mx-auto my-10 max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#ff3f6c]">
              Categories
            </p>

            <h2 className="text-2xl font-bold uppercase tracking-wider text-slate-900">
              Shop {title.toLowerCase()} by category
            </h2>
          </div>

          <p className="text-sm text-slate-600">{description}</p>
        </div>

        {isLoading ? (
          // Category skeleton grid
          <div
            className="flex gap-6"
            role="status"
            aria-label="Loading categories"
          >
            {Array.from({ length: 5 }).map((_, index) => (
              <CategoryCardSkeleton key={index} size={140} />
            ))}
          </div>
        ) : (
          <div>
            {rootCategoryError && (
              <p className="mb-4 text-sm text-amber-800" role="alert">
                Could not load the {title.toLowerCase()} category:{" "}
                {rootCategoryError}
                <button
                  type="button"
                  onClick={reloadRootCategory}
                  className="ml-2 font-semibold underline"
                >
                  Try again
                </button>
              </p>
            )}

            {visibleCategories.length === 0 ? (
              <p className="py-6 text-sm text-slate-600">
                No categories are available right now.
              </p>
            ) : (
              <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide">
                {visibleCategories.map((category) => (
                  <CategoryCard
                    key={category.id}
                    image={category.image}
                    title={category.title}
                    link={category.link}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Brands Section */}
      {(brands.length > 0 || brandsLoading || brandsError) && (
        <section
          id="brands"
          className="mx-auto my-10 max-w-7xl px-4 pb-8 sm:px-6 lg:px-8"
        >
          <div className="mb-8">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#ff3f6c]">
              Shop by brands
            </p>

            <h2 className="mt-2 text-2xl font-bold uppercase tracking-wider text-slate-900">
              Explore your favorite brands
            </h2>

            <p className="mt-2 text-sm text-slate-600">
              Explore products from brands you know and love.
            </p>
          </div>

          {brandsLoading ? (
            <p role="status" className="text-sm text-slate-500">
              Loading {title.toLowerCase()} brands...
            </p>
          ) : brandsError ? (
            <div role="alert" className="text-sm text-rose-700">
              <p>
                Could not load {title.toLowerCase()} brands: {brandsError}
              </p>

              <button
                type="button"
                onClick={reloadBrands}
                className="mt-2 font-semibold underline"
              >
                Try again
              </button>
            </div>
          ) : (
            <div className="scrollbar-hide flex gap-3 overflow-x-auto pb-2">
              {brands.map((brand) => (
                <BrandCard key={brand.id} brand={brand} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Products Section */}
      <section className="mx-auto my-10 max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#ff3f6c]">
            Shop {title}
          </p>

          <h2 className="mt-2 text-2xl font-bold uppercase tracking-wider text-slate-900">
            All {title.toLowerCase()} products
          </h2>

          <p className="mt-2 text-sm text-slate-600">
            Discover the latest essentials, selected for everyday use.
          </p>
        </div>

        {productsLoading ? (
          <ProductGridSkeleton
            count={10}
            className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5"
          />
        ) : productsError ? (
          <div role="alert" className="py-6 text-sm text-rose-700">
            <p>
              Could not load {title.toLowerCase()} products: {productsError}
            </p>
          </div>
        ) : (
          <ProductListing
            products={products}
            emptyTitle="No products available"
            emptyMessage={`No ${title.toLowerCase()} products are available right now.`}
          />
        )}
      </section>

    </main>
  );
}
