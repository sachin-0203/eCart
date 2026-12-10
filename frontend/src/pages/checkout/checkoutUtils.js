const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export const formatPrice = (amount) => currency.format(Number(amount) || 0);

export const createEmptyAddress = (profileDetails, user) => ({
  fullName:
    [profileDetails.first_name, profileDetails.last_name]
      .filter(Boolean)
      .join(" ") ||
    user ||
    "",
  phone: profileDetails.phone_number || "",
  postalCode: "",
  addressLine: "",
  locality: "",
  city: "",
  state: "",
  type: "Home",
});
