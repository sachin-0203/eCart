const SmallProductCardSkeleton = () => {
  return (
    <div
      className="animate-pulse overflow-hidden rounded-lg bg-white"
      aria-hidden="true"
    >
      {/* Product image */}
      <div className="h-48 w-full bg-slate-200" />

      {/* Product information */}
      <div className="space-y-3 p-3">
        {/* Product title */}
        <div className="h-4 w-3/4 rounded bg-slate-200" />

        {/* Product description */}
        <div className="h-3 w-full rounded bg-slate-200" />
        <div className="h-3 w-1/2 rounded bg-slate-200" />

        {/* Product price */}
        <div className="mt-4 h-5 w-1/3 rounded bg-slate-200" />

        {/* Action button */}
        <div className="h-9 w-full rounded-md bg-slate-200" />
      </div>
    </div>
  );
};

export default SmallProductCardSkeleton;
