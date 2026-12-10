import React from "react";
import { Link } from "react-router-dom";

import CategoryCardSkeleton from "./CategoryCardSkeleton";

export default function CategoryCard({
  image,
  title,
  link,
  size = 140,
  loading = false,
}) {
  // Display skeleton while category data is loading
  if (loading) {
    return <CategoryCardSkeleton size={size} />;
  }

  const isExternal = typeof link === "string" && /^(https?:)?\/\//.test(link);

  const Content = (
    <div className="flex flex-col items-center gap-4 rounded-2xl bg-white p-6 shadow-sm transition-transform duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className="rounded-full bg-white p-1">
        <div
          className="overflow-hidden rounded-full border-4"
          style={{
            width: size,
            height: size,
            borderColor: "#f7e6e6",
          }}
        >
          {image ? (
            <img
              src={image}
              alt={title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-slate-100 text-3xl font-semibold text-primary">
              {title.charAt(0)}
            </div>
          )}
        </div>
      </div>

      <h3 className="text-center font-sans text-base font-semibold text-slate-900">
        {title}
      </h3>
    </div>
  );

  if (!link) return Content;

  return isExternal ? (
    <a href={link} target="_blank" rel="noopener noreferrer">
      {Content}
    </a>
  ) : (
    <Link to={link}>{Content}</Link>
  );
}
