import { MapPin } from "lucide-react";

const inputClass =
  "mt-1.5 w-full rounded-md border border-slate-200 px-3.5 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-100";

export default function AddressPage({ address, onChange, onSubmit }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 sm:p-6">
      <div className="mb-5 flex items-start gap-3 border-b border-slate-100 pb-4">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-50 text-slate-700">
          <MapPin size={17} />
        </span>
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Add delivery address
          </h2>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            We’ll use these details to deliver your order.
          </p>
        </div>
      </div>

      <form id="checkout-address-form" onSubmit={onSubmit}>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium text-slate-700">
            Full name
            <input
              autoComplete="name"
              required
              maxLength={120}
              value={address.fullName}
              onChange={(event) => onChange("fullName", event.target.value)}
              className={inputClass}
              placeholder="Name on the delivery"
            />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Mobile number
            <input
              autoComplete="tel"
              type="tel"
              required
              pattern="[0-9+() -]{7,20}"
              value={address.phone}
              onChange={(event) => onChange("phone", event.target.value)}
              className={inputClass}
              placeholder="10-digit mobile number"
            />
          </label>
          <label className="text-sm font-medium text-slate-700 sm:col-span-2">
            Address
            <input
              autoComplete="street-address"
              required
              maxLength={240}
              value={address.addressLine}
              onChange={(event) => onChange("addressLine", event.target.value)}
              className={inputClass}
              placeholder="House / flat number, street"
            />
          </label>
          <label className="text-sm font-medium text-slate-700 sm:col-span-2">
            Apartment, suite, landmark (optional)
            <input
              maxLength={160}
              value={address.locality}
              onChange={(event) => onChange("locality", event.target.value)}
              className={inputClass}
              placeholder="Area, landmark"
            />
          </label>
          <label className="text-sm font-medium text-slate-700">
            City
            <input
              autoComplete="address-level2"
              required
              maxLength={80}
              value={address.city}
              onChange={(event) => onChange("city", event.target.value)}
              className={inputClass}
              placeholder="City"
            />
          </label>
          <label className="text-sm font-medium text-slate-700">
            State
            <input
              autoComplete="address-level1"
              required
              maxLength={80}
              value={address.state}
              onChange={(event) => onChange("state", event.target.value)}
              className={inputClass}
              placeholder="State"
            />
          </label>
          <label className="text-sm font-medium text-slate-700">
            PIN code
            <input
              autoComplete="postal-code"
              required
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              value={address.postalCode}
              onChange={(event) => onChange("postalCode", event.target.value)}
              className={inputClass}
              placeholder="6-digit PIN code"
            />
          </label>
        </div>

        <fieldset className="mt-5">
          <legend className="text-sm font-medium text-slate-700">
            Address type
          </legend>
          <div className="mt-2 flex gap-2">
            {["Home", "Work", "Other"].map((type) => (
              <button
                key={type}
                type="button"
                aria-pressed={address.type === type}
                onClick={() => onChange("type", type)}
                className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                  address.type === type
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 text-slate-600 hover:border-slate-400"
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </fieldset>
        <p className="mt-4 text-xs leading-5 text-slate-500">
          This address is used for this checkout and is not saved to your
          account.
        </p>
      </form>
    </section>
  );
}
