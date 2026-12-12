import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Box,
  Check,
  CheckCircle2,
  CircleX,
  Clock3,
  MapPin,
  Package,
  ShoppingBag,
} from "lucide-react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getOrders } from "../features/orders/api/orderApi";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

const statusStyles = {
  pending: "bg-amber-50 text-amber-800 ring-amber-200",
  confirmed: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  shipped: "bg-blue-50 text-blue-800 ring-blue-200",
  delivered: "bg-slate-100 text-slate-700 ring-slate-200",
  cancelled: "bg-rose-50 text-rose-800 ring-rose-200",
};

const statusLabels = {
  pending: "Processing",
  confirmed: "Confirmed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const formatDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
};

const deliverySteps = [
  { status: "confirmed", label: "Confirmed" },
  { status: "shipped", label: "Shipped" },
  { status: "delivered", label: "Delivered" },
];

function OrderProgress({ status }) {
  if (status === "cancelled") {
    return (
      <div className="flex items-center gap-2 border-t border-slate-100 bg-rose-50/60 px-5 py-3.5 text-xs font-semibold text-rose-700 sm:px-6">
        <CircleX size={16} />
        This order was cancelled
      </div>
    );
  }

  const activeStep = deliverySteps.findIndex((step) => step.status === status);
  const progress = activeStep > 0 ? activeStep / (deliverySteps.length - 1) : 0;
  const currentLabel =
    status === "pending"
      ? "Awaiting confirmation"
      : statusLabels[status] || "Status update";
  const deliveryBoyPosition = `${16.667 + progress * 66.666}%`;

  return (
    <section
      aria-label={`Order progress: ${currentLabel}`}
      className="border-t border-slate-100 bg-slate-50/60 px-5 py-4 sm:px-6"
    >
      <div className="mb-1 flex items-center justify-between gap-3">
        <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
          Delivery progress
        </p>
        <p className="text-xs font-semibold text-slate-800">{currentLabel}</p>
      </div>
      <div className="relative pt-9">
        <div className="absolute left-[16.667%] right-[16.667%] top-12 h-0.5 bg-slate-200">
          <div
            className="h-full bg-emerald-500 transition-[width] duration-500"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
        <div
          className="absolute top-0 z-10 -translate-x-1/2"
          style={{ left: deliveryBoyPosition }}
        >
          {status === "delivered" ? (
            <Check
              aria-label="Delivered"
              role="img"
              size={28}
              className="text-emerald-600"
            />
          ) : (
            <img
              src="/delivery-boy.svg"
              alt={`Delivery status: ${currentLabel}`}
              className="h-9 w-9 object-contain"
            />
          )}
        </div>
        <ol className="relative grid grid-cols-3">
          {deliverySteps.map((step, index) => {
            const isComplete = activeStep >= 0 && index < activeStep;
            const isCurrent = index === activeStep;

            return (
              <li
                key={step.status}
                aria-current={isCurrent ? "step" : undefined}
                className="flex flex-col items-center gap-1.5 text-center"
              >
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full border-2 text-[10px] font-bold ${
                    isComplete
                      ? "border-emerald-500 bg-emerald-500 text-white"
                      : isCurrent
                        ? "border-primary bg-primary text-white"
                        : "border-slate-300 bg-white text-slate-400"
                  }`}
                >
                  {isComplete ? <CheckCircle2 size={14} /> : index + 1}
                </span>
                <span
                  className={`text-[11px] ${
                    isComplete || isCurrent
                      ? "font-semibold text-slate-800"
                      : "font-medium text-slate-400"
                  }`}
                >
                  {step.label}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

function OrderCard({ order, isJustPlaced }) {
  const address = order.shipping_address || {};

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      {isJustPlaced && (
        <div className="flex items-center gap-2 border-b border-emerald-100 bg-emerald-50 px-5 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 size={17} />
          Payment verified — your order is confirmed.
        </div>
      )}
      <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-base font-semibold text-slate-950">
              Order #{order.id}
            </h2>
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
                statusStyles[order.status] || "bg-slate-100 text-slate-700 ring-slate-200"
              }`}
            >
              {statusLabels[order.status] || order.status}
            </span>
          </div>
          <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-slate-500">
            <Clock3 size={14} />
            Placed {formatDate(order.created_at)}
          </p>
        </div>
        <div className="sm:text-right">
          <p className="text-xs text-slate-500">Order total</p>
          <p className="mt-1 text-lg font-semibold text-slate-950">
            {currency.format(Number(order.total_amount || 0))}
          </p>
        </div>
      </div>

      <div className="divide-y divide-slate-100 px-5 sm:px-6">
        {(order.items || []).map((item) => (
          <div key={item.id} className="flex items-center justify-between gap-4 py-4">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                <Box size={18} />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-900">
                  {item.product?.title || "Product"}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Qty {item.quantity} · {currency.format(Number(item.price || 0))} each
                </p>
              </div>
            </div>
            <p className="shrink-0 text-sm font-semibold text-slate-800">
              {currency.format(Number(item.subtotal || 0))}
            </p>
          </div>
        ))}
      </div>

      {Object.values(address).some(Boolean) && (
        <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-6">
          <div className="flex items-start gap-2.5">
            <MapPin size={16} className="mt-0.5 shrink-0 text-slate-500" />
            <div className="text-xs leading-5 text-slate-600">
              <p className="font-semibold text-slate-800">Delivery address</p>
              <p>
                {[address.full_name, address.address_line, address.locality, address.city, address.state, address.postal_code]
                  .filter(Boolean)
                  .join(", ")}
              </p>
              {address.phone && <p>{address.phone}</p>}
            </div>
          </div>
        </div>
      )}
      <OrderProgress status={order.status} />
    </article>
  );
}

export default function OrdersPage() {
  const { accessToken, authLoading, user } = useAuth();
  const location = useLocation();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const loadOrders = useCallback(async () => {
    setIsLoading(true);
    setLoadError("");
    try {
      setOrders(await getOrders());
    } catch (error) {
      setLoadError(error.message || "Your orders could not be loaded.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && accessToken && user) loadOrders();
  }, [accessToken, authLoading, loadOrders, user]);

  if (authLoading) {
    return (
      <main className="flex min-h-[50vh] items-center justify-center px-4">
        <p role="status" className="text-sm text-slate-500">Loading your account...</p>
      </main>
    );
  }

  if (!accessToken || !user) return <Navigate to="/login" replace state={{ from: location }} />;

  const orderId = location.state?.orderId;

  return (
    <main className="min-h-[calc(100vh-5rem)] bg-slate-50 px-4 py-9 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-4xl">
        <header className="mb-7 border-b border-slate-200 pb-6 sm:mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
            Account
          </p>
          <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-slate-950">My orders</h1>
              <p className="mt-2 text-sm text-slate-600">
                Your purchases and delivery details, all in one place.
              </p>
            </div>
            <Link
              to="/shop/products"
              className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Continue shopping <ArrowRight size={16} />
            </Link>
          </div>
        </header>

        {isLoading ? (
          <div role="status" className="space-y-4">
            {[0, 1].map((item) => (
              <div key={item} className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
            ))}
            <span className="sr-only">Loading your orders...</span>
          </div>
        ) : loadError ? (
          <section className="rounded-2xl border border-rose-200 bg-white px-6 py-12 text-center">
            <AlertCircle size={30} className="mx-auto text-rose-600" />
            <h2 className="mt-3 font-semibold text-slate-900">We couldn’t load your orders</h2>
            <p className="mt-1 text-sm text-slate-500">{loadError}</p>
            <button
              type="button"
              onClick={loadOrders}
              className="mt-5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Try again
            </button>
          </section>
        ) : orders.length === 0 ? (
          <section className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-600">
              <ShoppingBag size={24} />
            </span>
            <h2 className="mt-4 text-lg font-semibold text-slate-900">No orders yet</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
              Once you place an order, its items and delivery details will appear here.
            </p>
            <Link
              to="/shop/products"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
            >
              Explore products <ArrowRight size={16} />
            </Link>
          </section>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                isJustPlaced={String(order.id) === String(orderId)}
              />
            ))}
          </div>
        )}

        <Link
          to="/profile"
          className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-slate-950"
        >
          <Package size={16} />
          Back to profile
        </Link>
      </div>
    </main>
  );
}
