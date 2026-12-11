import {
  Check,
  CreditCard,
  MapPin,
  PackageCheck,
  Wallet,
} from "lucide-react";

const paymentMethods = [
  {
    id: "upi",
    label: "UPI",
    description: "Google Pay, PhonePe, Paytm and more",
    icon: Wallet,
  },
  {
    id: "card",
    label: "Credit or debit card",
    description: "Visa, Mastercard, RuPay and more",
    icon: CreditCard,
  },
  {
    id: "cod",
    label: "Cash on delivery",
    description: "Not available yet",
    icon: PackageCheck,
  },
];

export default function PaymentPage({
  address,
  selectedMethod,
  onSelectMethod,
  onChangeAddress,
}) {
  return (
    <>
      <section className="rounded-lg border border-slate-200 bg-white p-4 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <MapPin size={17} />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-semibold text-slate-900">
                  Delivering to {address.fullName}
                </h2>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-600">
                  {address.type}
                </span>
              </div>
              <p className="mt-1 text-sm leading-5 text-slate-600">
                {address.addressLine}
                {address.locality ? `, ${address.locality}` : ""}
                {`, ${address.city}, ${address.state} ${address.postalCode}`}
              </p>
              <p className="mt-1 text-xs text-slate-500">{address.phone}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onChangeAddress}
            className="shrink-0 text-xs font-semibold text-slate-700 underline underline-offset-4"
          >
            Change
          </button>
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white px-4 sm:px-6">
        <div className="border-b border-slate-100 py-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Choose payment method
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            UPI and card payments are securely processed by Razorpay.
          </p>
        </div>
        <fieldset>
          <legend className="sr-only">Choose a payment method</legend>
          <div className="divide-y divide-slate-100">
            {paymentMethods.map((method) => {
              const Icon = method.icon;
              const isSelected = selectedMethod === method.id;

              return (
                <label
                  key={method.id}
                  className={`flex cursor-pointer items-center gap-4 py-4 ${
                    isSelected ? "text-slate-900" : "text-slate-600"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment-method"
                    value={method.id}
                    checked={isSelected}
                    onChange={() => onSelectMethod(method.id)}
                    className="h-4 w-4 accent-slate-900"
                  />
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-600">
                    <Icon size={19} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold">
                      {method.label}
                    </span>
                    <span className="mt-1 block text-xs text-slate-500">
                      {method.description}
                    </span>
                  </span>
                  {isSelected && (
                    <Check size={17} className="text-emerald-600" />
                  )}
                </label>
              );
            })}
          </div>
        </fieldset>
        <p className="border-t border-slate-100 py-4 text-xs leading-5 text-slate-500">
          Payment details are entered securely in Razorpay Checkout and are not
          stored by eCart.
        </p>
      </section>
    </>
  );
}
