const ProductGridSkeleton = ({
  count = 8,
  className = "grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4",
}) => {
  return (
    <div
      className={`animate-pulse ${className}`}
      role="status"
      aria-label="Loading products"
    >
      <span className="sr-only">Loading products...</span>

      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
        >
          {/* Product image */}
          <div className="relative h-48 bg-slate-100 sm:h-52">
            {/* Product badge */}
            <div className="absolute left-2 top-2 h-4 w-16 rounded-full bg-slate-200" />
          </div>

          {/* Product information */}
          <div className="space-y-3 p-3">
            {/* Category and rating */}
            <div className="flex items-center justify-between">
              <div className="h-2.5 w-16 rounded bg-slate-200" />
              <div className="h-3 w-10 rounded bg-slate-200" />
            </div>

            {/* Product title */}
            <div className="h-4 w-4/5 rounded bg-slate-200" />

            {/* Divider */}
            <div className="border-t border-slate-100 pt-3">
              {/* Price */}
              <div className="h-4 w-2/5 rounded bg-slate-200" />
            </div>

            {/* Add to bag button */}
            <div className="h-8 w-full rounded-md bg-slate-200" />
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProductGridSkeleton;
