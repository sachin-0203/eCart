import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import Breadcrumbs from "../../components/ui/Breadcrumbs";
import CategoryCard from "../../components/ui/CategoryCard";
import ProductListing from "../../components/ui/ProductListing";
import { getProductPageByParams } from "../../features/admin/api/productApi";
import { getCategoryImageUrl } from "../../features/category/api/categoryApi";
import useCategoryBySlug from "../../features/category/hooks/useCategoryBySlug";
import useCategories from "../../features/category/hooks/useCategories";
import { formatLabel } from "../../utils/productFilters";

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({
    count: 0,
    total_pages: 1,
    current_page: 1,
    next: null,
    previous: null,
  });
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
          page: urlParams.get("page") || 1,
        };

        const data = await getProductPageByParams(params);

        if (
          !Array.isArray(data?.results) ||
          !Number.isInteger(data?.count) ||
          !Number.isInteger(data?.total_pages) ||
          !Number.isInteger(data?.current_page)
        ) {
          throw new Error("Invalid product response.");
        }

        if (active) {
          setProducts(data.results);
          setPagination({
            count: data.count,
            total_pages: data.total_pages,
            current_page: data.current_page,
            next: data.next,
            previous: data.previous,
          });
        }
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
        params.delete("page");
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

    params.delete("page");
    setSearchParams(params);
  };

  const changePage = (page) => {
    const params = new URLSearchParams(searchParams);
    if (page === 1) {
      params.delete("page");
    } else {
      params.set("page", String(page));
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

        <ProductListing
          products={products}
          loading={loading}
          error={error}
          onRetry={() => setRetryCount((count) => count + 1)}
          pagination={pagination}
          onPageChange={changePage}
          toolbarRight={
            (selectedBrand || searchTerm) && (
              <p className="text-sm text-slate-500">
                {selectedBrand && `Brand: ${formatLabel(selectedBrand)}`}
                {selectedBrand && searchTerm && " · "}
                {searchTerm && `Search: ${searchTerm}`}
              </p>
            )
          }
        />
      </section>
    </main>
  );
};

export default Products;