import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Box,
  CalendarDays,
  Eye,
  LoaderCircle,
  Mail,
  MapPin,
  Package,
  Phone,
  ShoppingBag,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { getOrders, updateOrderStatus } from "../../api/orderApi";
import AdminLoading from "../../components/AdminLoading";
import AdminSearch from "../../components/AdminSearch";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

const statusStyles = {
  pending: "bg-amber-50 text-amber-700",
  confirmed: "bg-sky-50 text-sky-700",
  shipped: "bg-violet-50 text-violet-700",
  delivered: "bg-emerald-50 text-emerald-700",
  cancelled: "bg-rose-50 text-rose-700",
};

const statusLabels = {
  pending: "Pending",
  confirmed: "Confirmed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const statusOptions = Object.entries(statusLabels).map(([value, label]) => ({
  value,
  label,
}));

const formatDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
};

const getCustomerName = (order) => {
  const customerName = [
    order.customer_details?.first_name,
    order.customer_details?.last_name,
  ]
    .filter(Boolean)
    .join(" ");

  return customerName || order.shipping_address?.full_name || "Customer";
};

function OrderDetailsPanel({ order, onClose, onStatusChange, statusDraft, onSaveStatus, isUpdating }) {
  const address = order.shipping_address || {};
  const customer = order.customer_details;

  return (
    <>
      <button
        type="button"
        aria-label="Close order details"
        onClick={onClose}
        className="fixed inset-0 z-40 cursor-default bg-slate-950/35"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-details-title"
        className="fixed inset-y-0 right-0 z-50 flex w-full max-w-xl flex-col bg-white shadow-2xl"
      >
        <header className="flex items-start justify-between border-b border-slate-200 px-5 py-5 sm:px-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
              Order details
            </p>
            <h2 id="order-details-title" className="mt-1 text-xl font-semibold text-slate-950">
              Order #{order.id}
            </h2>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
              <CalendarDays size={15} />
              {formatDate(order.created_at)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order details"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <X size={20} />
          </button>
        </header>

        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-7">
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Package size={16} className="text-slate-500" />
                Items ({(order.items || []).length})
              </h3>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                  statusStyles[order.status] || "bg-slate-100 text-slate-700"
                }`}
              >
                {statusLabels[order.status] || order.status}
              </span>
            </div>
            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 px-4">
              {(order.items || []).map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-4 py-3.5">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                      <Box size={17} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {item.product?.title || "Product"}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Qty {item.quantity} · {currency.format(Number(item.price || 0))} each
                      </p>
                    </div>
                  </div>
                  <p className="shrink-0 text-sm font-semibold text-slate-800">
                    {currency.format(Number(item.subtotal || 0))}
                  </p>
                </div>
              ))}
              <div className="flex items-center justify-between py-3.5 text-sm">
                <span className="font-medium text-slate-600">Order total</span>
                <span className="font-semibold text-slate-950">
                  {currency.format(Number(order.total_amount || 0))}
                </span>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 p-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <UserRound size={16} className="text-slate-500" />
              Customer
            </h3>
            <p className="mt-3 text-sm font-medium text-slate-900">{getCustomerName(order)}</p>
            {customer?.email && (
              <a
                href={`mailto:${customer.email}`}
                className="mt-1 inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-cyan-700"
              >
                <Mail size={14} />
                {customer.email}
              </a>
            )}
            {(address.phone || customer?.phone_number) && (
              <a
                href={`tel:${address.phone || customer.phone_number}`}
                className="mt-1 flex items-center gap-1.5 text-sm text-slate-600 hover:text-cyan-700"
              >
                <Phone size={14} />
                {address.phone || customer.phone_number}
              </a>
            )}
            {customer?.id != null && (
              <p className="mt-2 text-xs text-slate-400">Customer ID · {customer.id}</p>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 p-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <MapPin size={16} className="text-slate-500" />
              Delivery address
            </h3>
            {Object.values(address).some(Boolean) ? (
              <div className="mt-3 space-y-1 text-sm leading-5 text-slate-600">
                {address.full_name && <p className="font-medium text-slate-900">{address.full_name}</p>}
                {address.address_line && <p>{address.address_line}</p>}
                {address.locality && <p>{address.locality}</p>}
                <p>
                  {[address.city, address.state, address.postal_code]
                    .filter(Boolean)
                    .join(", ")}
                </p>
                {address.type && (
                  <p className="pt-1 text-xs capitalize text-slate-400">{address.type} address</p>
                )}
              </div>
            ) : (
              <p className="mt-2 text-sm text-slate-500">No delivery address provided.</p>
            )}
          </section>
        </div>

        <footer className="border-t border-slate-200 bg-white px-5 py-4 sm:px-7">
          <label htmlFor="order-status" className="mb-2 block text-xs font-semibold text-slate-600">
            Update order status
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <select
              id="order-status"
              value={statusDraft}
              onChange={(event) => onStatusChange(event.target.value)}
              disabled={isUpdating}
              className="min-h-11 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-slate-400 disabled:opacity-60"
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={onSaveStatus}
              disabled={isUpdating || statusDraft === order.status}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isUpdating && <LoaderCircle size={16} className="animate-spin" />}
              {isUpdating ? "Saving..." : "Save status"}
            </button>
          </div>
        </footer>
      </aside>
    </>
  );
}

export default function OrderManagementPage() {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [statusDraft, setStatusDraft] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const loadOrders = useCallback(async () => {
    setIsLoading(true);
    setLoadError("");
    try {
      setOrders(await getOrders());
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const totalRevenue = useMemo(
    () =>
      orders
        .filter((order) => order.status !== "cancelled")
        .reduce((sum, order) => sum + Number(order.total_amount || 0), 0),
    [orders],
  );

  const visibleOrders = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return orders.filter((order) => {
      const productTitles = (order.items || [])
        .map((item) => item.product?.title)
        .filter(Boolean)
        .join(" ");
      const matchesSearch =
        normalizedSearch.length === 0 ||
        [
          String(order.id),
          order.status,
          productTitles,
          getCustomerName(order),
          order.customer_details?.email,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(normalizedSearch);

      return matchesSearch && (statusFilter === "all" || order.status === statusFilter);
    });
  }, [orders, search, statusFilter]);

  const countByStatus = (status) =>
    orders.filter((order) => order.status === status).length;

  const openOrder = (order) => {
    setSelectedOrder(order);
    setStatusDraft(order.status);
  };

  const handleStatusUpdate = async () => {
    if (!selectedOrder || statusDraft === selectedOrder.status) return;

    setUpdatingId(selectedOrder.id);
    try {
      const updatedOrder = await updateOrderStatus(selectedOrder.id, statusDraft);
      setOrders((current) =>
        current.map((order) =>
          order.id === updatedOrder.id ? { ...order, ...updatedOrder } : order,
        ),
      );
      setSelectedOrder(updatedOrder);
      toast.success(`Order #${updatedOrder.id} marked ${statusLabels[updatedOrder.status]}.`);
    } catch (error) {
      toast.error("Could not update order status", { description: error.message });
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
          Fulfilment
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">Orders</h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Manage orders, customers, and delivery progress.
        </p>
      </header>

      <div className="scrollbar-hide flex gap-2 overflow-x-auto pb-1">
        {[
          { label: "Total orders", value: orders.length, tone: "text-slate-950" },
          { label: "Pending", value: countByStatus("pending"), tone: "text-amber-700" },
          { label: "Confirmed", value: countByStatus("confirmed"), tone: "text-sky-700" },
          { label: "Shipped", value: countByStatus("shipped"), tone: "text-violet-700" },
          { label: "Revenue", value: currency.format(totalRevenue), tone: "text-emerald-700" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="flex min-w-[145px] flex-1 items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-3"
          >
            <p className="text-xs font-medium text-slate-500">{stat.label}</p>
            <p className={`text-base font-semibold ${stat.tone}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 flex-1">
            <AdminSearch
              value={search}
              onChange={setSearch}
              placeholder="Search order, customer, or product"
              label="Search orders"
            />
          </div>
          <div className="scrollbar-hide flex gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1">
            {[
              { value: "all", label: "All" },
              ...statusOptions,
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setStatusFilter(option.value)}
                aria-pressed={statusFilter === option.value}
                className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  statusFilter === option.value
                    ? "bg-white text-slate-950 shadow-sm"
                    : "text-slate-600 hover:text-slate-950"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <AdminLoading label="Loading orders" />
        ) : loadError ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <AlertCircle className="text-red-500" size={30} />
            <h2 className="mt-3 font-semibold text-slate-900">Could not load orders</h2>
            <p className="mt-1 max-w-lg text-sm text-slate-500">{loadError}</p>
            <button
              type="button"
              onClick={loadOrders}
              className="mt-4 rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Try again
            </button>
          </div>
        ) : visibleOrders.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <ShoppingBag className="text-slate-300" size={36} />
            <h2 className="mt-3 font-semibold text-slate-900">
              {orders.length ? "No matching orders" : "No orders yet"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {orders.length
                ? "Try a different search or status filter."
                : "Orders placed by customers will appear here."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 font-medium">Order</th>
                  <th className="px-5 py-3.5 font-medium">Customer</th>
                  <th className="px-5 py-3.5 font-medium">Items</th>
                  <th className="px-5 py-3.5 font-medium">Total</th>
                  <th className="px-5 py-3.5 font-medium">Status</th>
                  <th className="px-5 py-3.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleOrders.map((order) => {
                  const itemNames = (order.items || [])
                    .map((item) => item.product?.title)
                    .filter(Boolean);

                  return (
                    <tr key={order.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <p className="text-sm font-semibold text-slate-900">#{order.id}</p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {formatDate(order.created_at)}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="text-sm font-medium text-slate-800">{getCustomerName(order)}</p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {order.customer_details?.email || "No email provided"}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="text-sm text-slate-700">
                          {itemNames[0] || "No items"}
                          {itemNames.length > 1 && (
                            <span className="text-slate-500"> +{itemNames.length - 1} more</span>
                          )}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-sm font-semibold text-slate-900">
                        {currency.format(Number(order.total_amount || 0))}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                            statusStyles[order.status] ?? "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {statusLabels[order.status] ?? order.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => openOrder(order)}
                          aria-label={`View order ${order.id}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                        >
                          <Eye size={15} />
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedOrder && (
        <OrderDetailsPanel
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onStatusChange={setStatusDraft}
          statusDraft={statusDraft}
          onSaveStatus={handleStatusUpdate}
          isUpdating={updatingId === selectedOrder.id}
        />
      )}
    </div>
  );
}
