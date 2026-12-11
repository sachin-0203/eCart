import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  CreditCard,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import apiClient from "../../lib/api/client";
import AddressPage from "./AddressPage";
import BagPage from "./BagPage";
import PaymentPage from "./PaymentPage";
import { createEmptyAddress, formatPrice } from "./checkoutUtils";

let razorpayScriptPromise;

function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve();
  if (!razorpayScriptPromise) {
    razorpayScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => {
        razorpayScriptPromise = undefined;
        reject(new Error("Unable to load Razorpay checkout."));
      };
      document.body.appendChild(script);
    });
  }
  return razorpayScriptPromise;
}

const steps = [
  { id: "cart", label: "Bag", icon: ShoppingBag },
  { id: "address", label: "Address", icon: MapPin },
  { id: "payment", label: "Payment", icon: CreditCard },
];

function CheckoutSteps({ activeStep, onStepChange, addressSaved }) {
  const activeIndex = steps.findIndex((step) => step.id === activeStep);

  return (
    <nav
      aria-label="Checkout progress"
      className="mx-auto flex w-fit items-center"
    >
      {steps.map((step, index) => {
        const Icon = step.icon;
        const complete = index < activeIndex;
        const current = index === activeIndex;
        const canNavigate =
          complete || (step.id === "payment" && addressSaved);

        return (
          <div
            key={step.id}
            className="flex shrink-0 items-center"
          >
            <button
              type="button"
              onClick={() => canNavigate && onStepChange(step.id)}
              disabled={!canNavigate && !current}
              aria-current={current ? "step" : undefined}
              className={`flex items-center gap-1.5 whitespace-nowrap text-[9px] font-bold uppercase tracking-[0.08em] transition sm:gap-2 sm:text-[11px] sm:tracking-[0.1em] ${
                current
                  ? "text-emerald-600"
                  : complete
                    ? "text-slate-700"
                    : "text-slate-400"
              } ${canNavigate ? "cursor-pointer hover:text-emerald-700" : "cursor-default"}`}
            >
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full border sm:h-7 sm:w-7 ${
                  current
                    ? "border-emerald-500 bg-emerald-50"
                    : complete
                      ? "border-emerald-500 bg-emerald-500 text-white"
                      : "border-slate-200 bg-white"
                }`}
              >
                {complete ? <Check size={13} /> : <Icon size={13} />}
              </span>
              {step.label}
            </button>
            {index < steps.length - 1 && (
              <span
                className={`mx-2 h-px w-3 border-t border-dashed sm:mx-2.5 sm:w-5 ${
                  complete ? "border-emerald-400" : "border-slate-300"
                }`}
                aria-hidden="true"
              />
            )}
          </div>
        );
      })}
    </nav>
  );
}

export default function CheckoutPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    cartItems,
    subtotal,
    discount,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();
  const { profileDetails, user } = useAuth();
  const routeStep = location.pathname
    .replace(/\/+$/, "")
    .split("/")
    .pop();
  const activeStep = steps.some((step) => step.id === routeStep)
    ? routeStep
    : "cart";
  const [address, setAddress] = useState(() =>
    createEmptyAddress(profileDetails, user),
  );
  const [addressTouched, setAddressTouched] = useState(false);
  const [addressSaved, setAddressSaved] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [orderNotice, setOrderNotice] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const goToStep = (step) => navigate(`/checkout/${step}`);

  useEffect(() => {
    if (addressTouched) return;
    setAddress((current) => ({
      ...current,
      fullName:
        [profileDetails.first_name, profileDetails.last_name]
          .filter(Boolean)
          .join(" ") ||
        user ||
        current.fullName,
      phone: profileDetails.phone_number || current.phone,
    }));
  }, [addressTouched, profileDetails, user]);

  useEffect(() => {
    if (location.pathname === "/checkout") {
      navigate("/checkout/cart", { replace: true });
    } else if (activeStep === "payment" && !addressSaved) {
      navigate("/checkout/address", { replace: true });
    }
  }, [activeStep, addressSaved, location.pathname, navigate, routeStep]);

  if (cartItems.length === 0) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-12">
        <section className="max-w-md text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-slate-700 shadow-sm">
            <ShoppingBag size={26} />
          </div>
          <h1 className="mt-5 text-2xl font-semibold text-slate-900">
            Your bag is empty
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Add something you love, then come back to complete your order.
          </p>
          <Link
            to="/shop/products"
            className="mt-6 inline-flex items-center gap-2 rounded-md bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            Continue shopping <ArrowRight size={16} />
          </Link>
        </section>
      </main>
    );
  }

  const itemCount = cartItems.reduce((count, item) => count + item.quantity, 0);
  const originalTotal = Number(subtotal) + Number(discount);
  const stepIndex = steps.findIndex((step) => step.id === activeStep);

  const handleAddressChange = (field, value) => {
    setAddressTouched(true);
    setAddressSaved(false);
    setOrderNotice("");
    setAddress((current) => ({ ...current, [field]: value }));
  };

  const handleAddressSubmit = (event) => {
    event.preventDefault();
    setAddressSaved(true);
    setOrderNotice("");
    goToStep("payment");
  };

  const handlePlaceOrder = async () => {
    if (!paymentMethod) {
      setOrderNotice("Choose a payment method to continue.");
      return;
    }

    if (paymentMethod === "cod") {
      setOrderNotice("Cash on delivery is not available yet.");
      return;
    }

    const key = import.meta.env.VITE_RAZORPAY_KEY_ID;
    if (!key) {
      setOrderNotice("Online payments are not configured. Please contact support.");
      return;
    }

    const amount = Math.round(Number(subtotal) * 100);
    if (!Number.isSafeInteger(amount) || amount < 100) {
      setOrderNotice("The order total must be at least ₹1.00 to pay online.");
      return;
    }

    setIsProcessing(true);
    setOrderNotice("");
    try {
      await loadRazorpay();
      const { data: order } = await apiClient.post("/create-order/", {
        amount,
        currency: "INR",
      });

      const checkout = new window.Razorpay({
        key,
        amount: order.amount,
        currency: order.currency,
        name: "eCart",
        description: "Order payment",
        order_id: order.order_id,
        prefill: {
          name: address.fullName,
          contact: address.phone,
        },
        handler: async (payment) => {
          try {
            const { data: result } = await apiClient.post("/verify-payment/", {
              razorpay_payment_id: payment.razorpay_payment_id,
              razorpay_order_id: payment.razorpay_order_id,
              razorpay_signature: payment.razorpay_signature,
              items: cartItems.map((item) => ({
                product_id: Number(item.id),
                quantity: Number(item.quantity),
              })),
              shipping_address: {
                full_name: address.fullName,
                phone: address.phone,
                address_line: address.addressLine,
                locality: address.locality,
                city: address.city,
                state: address.state,
                postal_code: address.postalCode,
                type: address.type,
              },
            });
            if (result.verified && result.order_id) {
              clearCart();
              navigate("/orders", { state: { orderId: result.order_id } });
              return;
            }
            setOrderNotice("Payment could not be verified. Please contact support.");
          } catch (error) {
            setOrderNotice(
              error.message || "Payment verification failed. Please contact support.",
            );
          } finally {
            setIsProcessing(false);
          }
        },
        modal: {
          ondismiss: () => {
            setIsProcessing(false);
            setOrderNotice("Payment cancelled. No payment was confirmed.");
          },
        },
        theme: { color: "#0f172a" },
      });

      checkout.on("payment.failed", (event) => {
        setIsProcessing(false);
        setOrderNotice(
          event.error?.description || "Payment failed. Please try again.",
        );
      });
      checkout.open();
    } catch (error) {
      setIsProcessing(false);
      setOrderNotice(error.message || "Unable to start checkout. Please try again.");
    }
  };

  const continueLabel =
    activeStep === "cart"
      ? "Continue to address"
      : activeStep === "address"
        ? "Continue to payment"
        : "Place order";

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() =>
              activeStep === "cart"
                ? navigate("/shop/products")
                : goToStep("cart")
            }
            aria-label={
              activeStep === "cart" ? "Back to shopping" : "Back to bag"
            }
            className="inline-flex w-fit items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-slate-950"
          >
            <ArrowLeft size={16} />
            <span className="hidden sm:inline">
              {activeStep === "cart" ? "Back to shopping" : "Back to bag"}
            </span>
          </button>
          <CheckoutSteps
            activeStep={activeStep}
            onStepChange={goToStep}
            addressSaved={addressSaved}
          />
          <div className="justify-self-end">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500 sm:text-xs">
              <ShieldCheck size={18} className="text-emerald-500" />
              <span className="hidden sm:inline">Secure checkout</span>
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
        <div className="mb-6 flex flex-col gap-1 sm:mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
            Step {stepIndex + 1} of {steps.length}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            {activeStep === "cart"
              ? "Review your bag"
              : activeStep === "address"
                ? "Delivery address"
                : "Payment"}
          </h1>
          <p className="text-sm text-slate-500">
            {activeStep === "cart"
              ? `${itemCount} ${itemCount === 1 ? "item" : "items"} ready for checkout`
              : activeStep === "address"
                ? "Where should we deliver your order?"
                : "Choose how you would like to pay."}
          </p>
        </div>

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
          <section className="min-w-0 space-y-4">
            {activeStep === "cart" && (
              <BagPage
                cartItems={cartItems}
                itemCount={itemCount}
                onQuantityChange={updateQuantity}
                onRemove={removeFromCart}
              />
            )}
            {activeStep === "address" && (
              <AddressPage
                address={address}
                onChange={handleAddressChange}
                onSubmit={handleAddressSubmit}
              />
            )}
            {activeStep === "payment" && (
              <PaymentPage
                address={address}
                selectedMethod={paymentMethod}
                onSelectMethod={(method) => {
                  setPaymentMethod(method);
                  setOrderNotice("");
                }}
                onChangeAddress={() => goToStep("address")}
              />
            )}
          </section>

          <aside className="lg:sticky lg:top-6">
            <section className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
              <h2 className="text-sm font-semibold text-slate-900">
                Price details
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {itemCount} {itemCount === 1 ? "item" : "items"}
              </p>

              <div className="mt-5 space-y-3 border-b border-slate-100 pb-5 text-sm">
                <div className="flex items-center justify-between gap-3 text-slate-600">
                  <span>Total MRP</span>
                  <span>{formatPrice(originalTotal)}</span>
                </div>
                {Number(discount) > 0 && (
                  <div className="flex items-center justify-between gap-3 text-emerald-700">
                    <span>Product discount</span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between gap-3 text-slate-600">
                  <span>Delivery</span>
                  <span className="font-medium text-emerald-700">FREE</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 py-5">
                <span className="text-sm font-semibold text-slate-900">
                  Total amount
                </span>
                <span className="text-lg font-bold text-slate-900">
                  {formatPrice(subtotal)}
                </span>
              </div>

              {Number(discount) > 0 && (
                <p className="mb-4 rounded-md bg-emerald-50 px-3 py-2.5 text-xs font-medium text-emerald-800">
                  You save {formatPrice(discount)} on this order.
                </p>
              )}

              {activeStep === "address" && !addressSaved && (
                <p className="mb-3 text-xs leading-5 text-slate-500">
                  Enter your address details to continue to payment.
                </p>
              )}
              {activeStep === "payment" && (
                <div className="mb-4 flex items-start gap-2 rounded-md bg-slate-50 p-3 text-xs leading-5 text-slate-600">
                  <BadgeCheck
                    size={15}
                    className="mt-0.5 shrink-0 text-emerald-600"
                  />
                  Your order total is shown before any payment details are
                  requested.
                </div>
              )}

              {orderNotice && (
                <p
                  role="alert"
                  className="mb-3 rounded-md border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs leading-5 text-amber-900"
                >
                  {orderNotice}
                </p>
              )}

              {activeStep === "cart" && (
                <button
                  type="button"
                  onClick={() => goToStep("address")}
                  className="flex w-full items-center justify-center gap-2 rounded-md bg-slate-900 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-700"
                >
                  {continueLabel} <ArrowRight size={16} />
                </button>
              )}
              {activeStep === "address" && (
                <button
                  type="submit"
                  form="checkout-address-form"
                  className="flex w-full items-center justify-center gap-2 rounded-md bg-slate-900 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-700"
                >
                  {continueLabel} <ArrowRight size={16} />
                </button>
              )}
              {activeStep === "payment" && (
                <button
                  type="button"
                  onClick={handlePlaceOrder}
                  disabled={isProcessing}
                  className="flex w-full items-center justify-center gap-2 rounded-md bg-slate-900 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-wait disabled:opacity-60"
                >
                  {isProcessing
                    ? "Connecting to Razorpay..."
                    : paymentMethod === "cod"
                      ? continueLabel
                      : "Pay securely"}{" "}
                  <ArrowRight size={16} />
                </button>
              )}

              <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-slate-500">
                <ShieldCheck size={14} className="text-emerald-600" />
                Your checkout details stay private
              </div>
            </section>

            <div className="mt-4 flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 text-xs leading-5 text-slate-600">
              <Truck size={17} className="shrink-0 text-slate-500" />
              Delivery estimates are not available yet.
            </div>
          </aside>
        </div>

        <footer className="mt-8 border-t border-slate-200 pt-5 text-center text-xs text-slate-500">
          Need help?{" "}
          <Link
            to="/contact"
            className="font-semibold text-slate-700 underline underline-offset-4"
          >
            Contact support
          </Link>
        </footer>
      </div>
    </main>
  );
}
