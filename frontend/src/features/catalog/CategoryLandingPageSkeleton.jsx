import CategoryCardSkeleton from "../../components/ui/CategoryCardSkeleton";
import ProductGridSkeleton from "../../components/ui/ProductGridSkeleton";

export default function CategoryLandingPageSkeleton() {
  return (
    <main className="animate-pulse">
      {/* Hero Section Skeleton */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid min-h-[350px] overflow-hidden rounded-3xl bg-slate-200 md:grid-cols-2">
          {/* Hero Content */}
          <div className="flex flex-col justify-center space-y-5 p-8 sm:p-12">
            <div className="h-4 w-32 rounded bg-slate-300" />

            <div className="space-y-3">
              <div className="h-9 w-4/5 rounded bg-slate-300" />
              <div className="h-9 w-3/5 rounded bg-slate-300" />
            </div>

            <div className="space-y-2">
              <div className="h-4 w-full rounded bg-slate-300" />
              <div className="h-4 w-4/5 rounded bg-slate-300" />
            </div>

            <div className="h-11 w-36 rounded-lg bg-slate-300" />
          </div>

          {/* Hero Image */}
          <div className="min-h-[250px] bg-slate-300" />
        </div>
      </section>

      {/* Categories Section Skeleton */}
      <section className="mx-auto my-10 max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
        <div className="mb-6 space-y-3">
          <div className="h-4 w-28 rounded bg-slate-200" />
          <div className="h-7 w-72 max-w-full rounded bg-slate-200" />
        </div>

        <div
          className="flex gap-6"
          role="status"
          aria-label="Loading categories"
        >
          {Array.from({ length: 4 }).map((_, index) => (
            <CategoryCardSkeleton key={index} size={140} />
          ))}
        </div>
      </section>

      {/* Products Section Skeleton */}
      <section className="mx-auto my-10 max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
        <div className="mb-6 space-y-3">
          <div className="h-4 w-28 rounded bg-slate-200" />
          <div className="h-7 w-64 max-w-full rounded bg-slate-200" />
        </div>

        <ProductGridSkeleton
          count={10}
          className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5"
        />
      </section>

      {/* Brand Collections Skeleton */}
      <section className="mx-auto my-10 max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
        <div className="mb-6 space-y-3">
          <div className="h-4 w-28 rounded bg-slate-200" />
          <div className="h-7 w-56 max-w-full rounded bg-slate-200" />
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-36 rounded-2xl bg-slate-200" />
          ))}
        </div>
      </section>
    </main>
  );
}
