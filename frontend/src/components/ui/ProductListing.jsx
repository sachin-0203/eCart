import { useEffect, useState } from "react";
import SmallProductCard from "./SmallProductCard";
import SmallProductCardSkeleton from "./SmallProductCardSkeleton";

export default function ProductListing({
  products = [],
  loading = false,
  error = "",
  onRetry,
  pagination,
  onPageChange,
  toolbarRight,
  emptyTitle = "No products found",
  emptyMessage = "Try another category, brand, or explore the full collection.",
}) {
  const [localPage, setLocalPage] = useState(1);
  const pageSize = 10;
  const usesServerPagination = Boolean(pagination && onPageChange);
  const totalItems = usesServerPagination ? pagination.count : products.length;
  const totalPages = usesServerPagination
    ? pagination.total_pages
    : Math.ceil(products.length / pageSize);
  const currentPage = usesServerPagination
    ? pagination.current_page
    : Math.min(localPage, Math.max(totalPages, 1));
  const visibleProducts = usesServerPagination
    ? products
    : products.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  useEffect(() => {
    setLocalPage(1);
  }, [products]);

  const changePage = (page) => {
    if (usesServerPagination) {
      onPageChange(page);
    } else {
      setLocalPage(page);
    }
  };

  return (
    <>
      {!loading && !error && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <p className="text-sm font-medium text-slate-600">
            Showing {totalItems ? (currentPage - 1) * pageSize + 1 : 0}
            {"-"}
            {Math.min(currentPage * pageSize, totalItems)} of {totalItems}{" "}
            {totalItems === 1 ? "product" : "products"}
          </p>
          {toolbarRight}
        </div>
      )}

      {loading ? (
        <div
          className="grid gap-6 sm:grid-cols-3 lg:grid-cols-5"
          role="status"
          aria-label="Loading products"
        >
          <span className="sr-only">Loading products...</span>

          {Array.from({ length: 10 }).map((_, index) => (
            <SmallProductCardSkeleton key={index} />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-white p-10 text-center">
          <h2 className="text-xl font-semibold text-slate-900">
            Something went wrong
          </h2>
          <p className="mt-2 text-red-600">{error}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-5 rounded-lg bg-primary px-5 py-2 font-semibold text-white transition hover:opacity-90"
            >
              Retry
            </button>
          )}
        </div>
      ) : totalItems === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <h2 className="text-xl font-semibold text-slate-900">{emptyTitle}</h2>
          <p className="mt-2 text-slate-600">{emptyMessage}</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-3 lg:grid-cols-5">
          {visibleProducts.map((product) => (
            <SmallProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {!loading && !error && totalPages > 1 && (
        <nav
          className="mt-8 flex items-center justify-between"
          aria-label="Product pagination"
        >
          <button
            type="button"
            onClick={() => changePage(currentPage - 1)}
            disabled={currentPage === 1}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-sm text-slate-600">
            Page {currentPage} of {totalPages}
          </span>
          <button
            type="button"
            onClick={() => changePage(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
        </nav>
      )}
    </>
  );
}
