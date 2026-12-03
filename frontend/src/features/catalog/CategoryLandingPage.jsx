import { useMemo } from "react";
import ImageSlider from "../../components/ui/ImageSlider";
import CategoryCard from "../../components/ui/CategoryCard";
import SmallProductCard from "../../components/ui/SmallProductCard";
import BrandCard from "../../components/ui/BrandCard";
import useCategoryBySlug from "../category/hooks/useCategoryBySlug";
import { getCategoryImageUrl } from "../category/api/categoryApi";

export default function CategoryLandingPage({
  title,
  categorySlug,
  description,
  heroSlides,
  products = [],
  brandCollections = [],
}) {
  // Fetch the root category using its slug
  const {
    category: rootCategory,
    isLoading,
    error: rootCategoryError,
    refetch: reloadRootCategory,
  } = useCategoryBySlug(categorySlug);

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

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <ImageSlider slides={heroSlides} label={`${title} featured collection`} />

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
          <p className="py-6 text-sm text-slate-600" role="status">
            Loading categories...
          </p>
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
                  <div key={category.id} className="w-48 flex-shrink-0">
                    <CategoryCard
                      image={category.image}
                      title={category.title}
                      link={category.link}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Brands Section */}
      {brandCollections.length > 0 && (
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
              Discover popular brands across every fashion category.
            </p>
          </div>

          <div className="space-y-12">
            {brandCollections.map((collection) => (
              <div key={collection.title}>
                <div className="mb-5">
                  <h3 className="text-xl font-bold uppercase tracking-wide text-slate-900">
                    {collection.title}
                  </h3>

                  <p className="mt-1 text-sm text-slate-600">
                    {collection.subtitle}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                  {collection.brands.map((brand) => (
                    <BrandCard key={brand.name} brand={brand} />
                  ))}
                </div>
              </div>
            ))}
          </div>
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

        {products.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-600">
            No {title.toLowerCase()} products are available right now.
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-3 lg:grid-cols-5">
            {products.map((product) => (
              <SmallProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
