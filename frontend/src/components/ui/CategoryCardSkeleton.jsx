const CategoryCardSkeleton = ({ size = 140 }) => {
  return (
    <div
      className="animate-pulse flex flex-col items-center gap-4 rounded-2xl bg-white p-6 shadow-sm"
      aria-hidden="true"
    >
      {/* Circular image placeholder */}
      <div className="rounded-full bg-white p-1">
        <div
          className="overflow-hidden rounded-full border-4 border-[#f7e6e6] bg-slate-200"
          style={{ width: size, height: size }}
        />
      </div>

      {/* Category title placeholder */}
      <div className="h-4 w-24 rounded bg-slate-200" />
    </div>
  );
};

export default CategoryCardSkeleton;
