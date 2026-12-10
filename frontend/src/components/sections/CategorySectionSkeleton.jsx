const CategorySectionSkeleton = () => {
  return (
    <div
      className="grid animate-pulse auto-rows-[170px] grid-cols-2 gap-3
        sm:auto-rows-[200px] sm:gap-4
        md:grid-cols-3
        lg:auto-rows-[215px] lg:grid-cols-4"
      role="status"
      aria-label="Loading categories"
    >
      <span className="sr-only">Loading categories...</span>

      {/* Featured category */}
      <div className="col-span-2 row-span-2 rounded-2xl bg-slate-200" />

      {/* Remaining categories */}
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="rounded-2xl bg-slate-200" />
      ))}
    </div>
  );
};

export default CategorySectionSkeleton;
