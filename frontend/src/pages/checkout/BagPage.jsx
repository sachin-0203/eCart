import {
  Minus,
  Plus,
  Trash2,
  Truck,
} from "lucide-react";
import { Link } from "react-router-dom";
import { formatPrice } from "./checkoutUtils";

function CheckoutItem({ item, onQuantityChange, onRemove }) {
  return (
    <article className="flex gap-4 border-b border-slate-100 py-5 last:border-0">
      <div className="h-28 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-100 sm:h-32 sm:w-28">
        <img
          src={item.image}
          alt={item.title}
          className="h-full w-full object-cover"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-500">
            {item.brand || item.category || "eCart"}
          </p>
          <h3 className="mt-1 line-clamp-2 text-sm font-medium leading-5 text-slate-900">
            {item.title}
          </h3>
          <p className="mt-2 text-sm font-semibold text-slate-900">
            {formatPrice(item.price)}
            {Number(item.oldPrice) > Number(item.price) && (
              <span className="ml-2 text-xs font-normal text-slate-400 line-through">
                {formatPrice(item.oldPrice)}
              </span>
            )}
          </p>
          <p className="mt-2 inline-flex items-center gap-1 text-xs text-emerald-700">
            <Truck size={13} />
            Delivery included
          </p>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end">
          <div className="inline-flex items-center rounded-md border border-slate-200">
            <button
              type="button"
              onClick={() => onQuantityChange(item.id, item.quantity - 1)}
              aria-label={`Decrease quantity of ${item.title}`}
              className="flex h-8 w-8 items-center justify-center text-slate-600 transition hover:bg-slate-50"
            >
              <Minus size={13} />
            </button>
            <span
              className="min-w-8 text-center text-xs font-semibold"
              aria-live="polite"
            >
              {item.quantity}
            </span>
            <button
              type="button"
              onClick={() => onQuantityChange(item.id, item.quantity + 1)}
              aria-label={`Increase quantity of ${item.title}`}
              className="flex h-8 w-8 items-center justify-center text-slate-600 transition hover:bg-slate-50"
            >
              <Plus size={13} />
            </button>
          </div>
          <button
            type="button"
            onClick={() => onRemove(item.id)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-rose-600"
          >
            <Trash2 size={14} />
            Remove
          </button>
        </div>
      </div>
    </article>
  );
}

export default function BagPage({
  cartItems,
  itemCount,
  onQuantityChange,
  onRemove,
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-4 sm:px-6">
      <div className="flex items-center justify-between border-b border-slate-100 py-4">
        <h2 className="text-sm font-semibold text-slate-900">
          Your items <span className="text-slate-500">({itemCount})</span>
        </h2>
        <Link
          to="/shop/products"
          className="text-xs font-semibold text-slate-600 underline underline-offset-4 hover:text-slate-900"
        >
          Continue shopping
        </Link>
      </div>
      {cartItems.map((item) => (
        <CheckoutItem
          key={item.id}
          item={item}
          onQuantityChange={onQuantityChange}
          onRemove={onRemove}
        />
      ))}
    </div>
  );
}
