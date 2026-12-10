const ProductCardSkeleton = () => {
  return (
    <div className="animate-pulse rounded-lg border border-gray-200 p-3">
      {/* Product image placeholder */}
      <div className="h-48 w-full rounded-md bg-gray-200" />

      {/* Product title placeholder */}
      <div className="mt-4 h-4 w-3/4 rounded bg-gray-200" />

      {/* Product description placeholder */}
      <div className="mt-2 h-3 w-full rounded bg-gray-200" />
      <div className="mt-2 h-3 w-1/2 rounded bg-gray-200" />

      {/* Product price placeholder */}
      <div className="mt-4 h-5 w-1/3 rounded bg-gray-200" />

      {/* Button placeholder */}
      <div className="mt-4 h-9 w-full rounded-md bg-gray-200" />
    </div>
  );
};

export default ProductCardSkeleton;
