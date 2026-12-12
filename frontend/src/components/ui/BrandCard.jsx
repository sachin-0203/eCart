import React from "react";
import { Link } from "react-router-dom";

const BrandCard = ({ brand }) => {
  return (
    <Link
      to={brand.link || "#"}
      className="group block w-32 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
    >
      {/* Brand Image */}
      <div className="flex h-20 w-full items-center justify-center overflow-hidden p-2">
        {brand.logo ? (
          <img
            src={brand.logo}
            alt={brand.slug}
            className="h-auto max-h-14 w-auto max-w-[80%] object-contain transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <span aria-hidden="true" className="text-2xl font-bold text-slate-300">
            {brand.name?.charAt(0)}
          </span>
        )}
      </div>

      {/* Brand Name */}
      <div className="border-t border-slate-100 px-2 py-2 text-center">
        <h3 className="truncate text-[11px] font-bold uppercase tracking-wide text-text-primary">
          {brand.name}
        </h3>
      </div>
    </Link>
  );
};

export default BrandCard;