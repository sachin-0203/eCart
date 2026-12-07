import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import Breadcrumbs from "../../components/ui/Breadcrumbs";
import CategoryCard from "../../components/ui/CategoryCard";
import SmallProductCard from "../../components/ui/SmallProductCard";
import { getProductByParams } from "../../features/admin/api/productApi";
import { getCategoryImageUrl } from "../../features/category/api/categoryApi";
import useCategoryBySlug from "../../features/category/hooks/useCategoryBySlug";
import useCategories from "../../features/category/hooks/useCategories";
import { formatLabel } from "../../utils/productFilters";

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const { categories, isLoading: isLoadingCategories, error: categoriesError } =
    useCategories();

  const selectedDepartment = searchParams.get("department");
  const selectedCategory = searchParams.get("category");
  const selectedBrand = searchParams.get("brand");
  const searchTerm = searchParams.get("search");
  const categorySlug = selectedCategory || selectedDepartment;
  const {
    category: categoryBySlug,
    isLoading: isLoadingCategoryBySlug,
    error: categoryBySlugError,
    refetch: refetchCategoryBySlug,
  } = useCategoryBySlug(categorySlug);

  const queryString = searchParams.toString();

  useEffect(() => {
    let active = true;

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const urlParams = new URLSearchParams(queryString);

        const category = urlParams.get("category");
        const department = urlParams.get("department");

        // Use the selected category, or the department
        // when no subcategory is selected.
        const params = {
          category: (category || department)
            ?.trim()
            .toLowerCase()
            .replace(/\s+/g, "-"),

          brand: urlParams.get("brand") || undefined,
          search: urlParams.get("search") || undefined,
        };

        const data = await getProductByParams(params);

        if (!Array.isArray(data)) {
          throw new Error("Invalid product response.");
        }

        if (active) setProducts(data);
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load products. Please try again.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProducts();

    return () => {
      active = false;
    };
  }, [queryString, retryCount]);

  const pageTitle = useMemo(() => {
    if (selectedBrand && selectedCategory) {
      return `${formatLabel(selectedBrand)} ${formatLabel(selectedCategory)}`;
    }

    if (selectedBrand) {
      return formatLabel(selectedBrand);
    }

    if (selectedCategory) {
      return formatLabel(selectedCategory);
    }

    if (searchTerm) {
      return `Results for "${searchTerm}"`;
    }

    if (selectedDepartment) {
      return `${formatLabel(selectedDepartment)} Collection`;
    }

    return "All Products";
  }, [selectedDepartment, selectedCategory, selectedBrand, searchTerm]);

  const visibleCategoryCards = useMemo(() => {
    const categoryData = categorySlug
      ? categoryBySlug?.subcategories ?? []
      : categories.filter((category) => !category.parent);

    return categoryData
      .filter((category) => category.is_active !== false)
      .map((category) => {
        const params = new URLSearchParams(searchParams);
        params.set("category", category.slug);

        return {
          id: category.id,
          title: category.name,
          image: getCategoryImageUrl(category.image),
          link: `/shop/products?${params.toString()}`,
        };
      });
  }, [categories, categoryBySlug, categorySlug, searchParams]);

  const breadcrumbs = useMemo(() => {
    const items = [{ label: "Shop", to: "/shop/products" }];
    const departmentParams = new URLSearchParams();

    if (selectedDepartment) {
      departmentParams.set("department", selectedDepartment);
      items.push({
        label: formatLabel(selectedDepartment),
        to: `/shop/products?${departmentParams.toString()}`,
      });
    }

    if (selectedCategory) {
      const categoryParams = new URLSearchParams(departmentParams);
      categoryParams.set("category", selectedCategory);
      items.push({
        label: formatLabel(selectedCategory),
        to: `/shop/products?${categoryParams.toString()}`,
      });
    }

    if (selectedBrand) {
      const brandParams = new URLSearchParams(departmentParams);
      if (selectedCategory) brandParams.set("category", selectedCategory);
      brandParams.set("brand", selectedBrand);
      items.push({
        label: formatLabel(selectedBrand),
        to: `/shop/products?${brandParams.toString()}`,
      });
    }

    if (searchTerm) {
      items.push({ label: `Search: ${searchTerm}` });
    }

    if (
      !selectedCategory &&
      !selectedBrand &&
      !searchTerm &&
      selectedDepartment
    ) {
      items[items.length - 1].to = undefined;
    }

    return items;
  }, [selectedDepartment, selectedCategory, selectedBrand, searchTerm]);

  const handleCategoryChange = (category) => {
    const params = new URLSearchParams(searchParams);

    if (category === "All Products") {
      params.delete("category");
    } else {
      params.set("category", category);
    }

    setSearchParams(params);
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-7xl">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, ...breadcrumbs]} />

        {/* <header className="mb-8 border-b border-slate-200 pb-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                Product collection
              </p>

              <h1 className="mt-2 text-3xl font-semibold capitalize tracking-tight text-slate-950 md:text-4xl">
                {pageTitle}
              </h1>
            </div>
          </div>
        </header> */}

        {/* {visibleCategoryCards.length != 0 &&
         <section className="mb-10">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Categories
              </h2>
            </div>
            {selectedCategory && (
              <button
                type="button"
                onClick={() => handleCategoryChange("All Products")}
                className="text-sm font-medium text-slate-600 underline-offset-4 hover:text-slate-950 hover:underline"
              >
                View all
              </button>
            )}
          </div>
          {categorySlug && isLoadingCategoryBySlug ? (
            <p className="py-6 text-sm text-slate-500" role="status">
              Loading categories...
            </p>
          ) : categorySlug && categoryBySlugError ? (
            <div
              className="rounded-lg border border-red-200 bg-white p-4 text-sm text-red-700"
              role="alert"
            >
              <span>{categoryBySlugError}</span>
              <button
                type="button"
                onClick={refetchCategoryBySlug}
                className="ml-3 font-semibold underline"
              >
                Retry
              </button>
            </div>
          ) : !categorySlug && isLoadingCategories ? (
            <p className="py-6 text-sm text-slate-500" role="status">
              Loading categories...
            </p>
          ) : categoriesError && !categorySlug ? (
            <p
              className="rounded-lg border border-red-200 bg-white p-4 text-sm text-red-700"
              role="alert"
            >
              {categoriesError}
            </p>
          ) : visibleCategoryCards.length === 0 ? (
            <p className="py-6 text-sm text-slate-500">
              {categorySlug
                ? "No subcategories available."
                : "No categories available."}
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {visibleCategoryCards.map((category) => (
                <CategoryCard
                  key={category.id}
                  image={category.image}
                  title={category.title}
                  link={category.link}
                  size={96}
                />
              ))}
            </div>
          )}
        </section>} */}

        {!loading && !error && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <p className="text-sm font-medium text-slate-600">
              Showing {products.length}{" "}
              {products.length === 1 ? "product" : "products"}
            </p>
            {(selectedBrand || searchTerm) && (
              <p className="text-sm text-slate-500">
                {selectedBrand && `Brand: ${formatLabel(selectedBrand)}`}
                {selectedBrand && searchTerm && " · "}
                {searchTerm && `Search: ${searchTerm}`}
              </p>
            )}
          </div>
        )}

        {loading ? (
          <div
            className="rounded-2xl bg-white py-16 text-center text-slate-500 shadow-sm"
            role="status"
          >
            Loading products...
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-white p-10 text-center">
            <h2 className="text-xl font-semibold text-slate-900">
              Something went wrong
            </h2>

            <p className="mt-2 text-red-600">{error}</p>

            <button
              type="button"
              onClick={() => setRetryCount((count) => count + 1)}
              className="mt-5 rounded-lg bg-primary px-5 py-2 font-semibold text-white transition hover:opacity-90"
            >
              Retry
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <h2 className="text-xl font-semibold text-slate-900">
              No products found
            </h2>

            <p className="mt-2 text-slate-600">
              Try another category, brand, or explore the full collection.
            </p>
          </div>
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
};

export default Products;