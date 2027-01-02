const ISO_COUNTRY_PATTERN = /^[A-Z]{2}$/;
const DEFAULT_INDIA_PAISE = 1000;
const DEFAULT_INTL_CENTS = 100;

function parsePositiveInt(value, fallback, min = 100) {
  const trimmed = typeof value === "string" ? value.trim() : "";
  if (!trimmed || !/^\d+$/.test(trimmed)) {
    return fallback;
  }
  const parsed = Number.parseInt(trimmed, 10);
  if (!Number.isFinite(parsed) || !Number.isSafeInteger(parsed) || parsed < min) {
    return fallback;
  }
  return parsed;
}

function getCountryCode(req) {
  const raw = req?.headers?.["x-vercel-ip-country"];
  const candidate = Array.isArray(raw) ? raw[0] : raw;

  if (typeof candidate !== "string") {
    return "IN";
  }

  const normalized = candidate.trim().toUpperCase();
  return ISO_COUNTRY_PATTERN.test(normalized) ? normalized : "IN";
}

export function formatPrice(currency, minorAmount) {
  const formatted = (minorAmount / 100).toFixed(minorAmount % 100 === 0 ? 0 : 2);
  if (currency === "USD") {
    return `$${formatted}`;
  }
  return `₹${formatted}`;
}

export function resolvePricing(req) {
  const country = getCountryCode(req);
  const indiaPaise = parsePositiveInt(
    process.env.INDIA_PRICE_INR_PAISE,
    DEFAULT_INDIA_PAISE,
    100
  );
  const intlCents = parsePositiveInt(
    process.env.INTERNATIONAL_PRICE_USD_CENTS,
    DEFAULT_INTL_CENTS,
    100
  );
  const internationalEnabled =
    String(process.env.INTERNATIONAL_PAYMENTS_ENABLED || "")
      .trim()
      .toLowerCase() === "true";

  if (country === "IN") {
    return {
      country: "IN",
      region: "IN",
      currency: "INR",
      amount: indiaPaise,
      displayPrice: formatPrice("INR", indiaPaise),
      internationalEnabled,
      isAvailable: true,
      paymentHint: "UPI, Cards & Netbanking",
    };
  }

  return {
    country,
    region: "INTL",
    currency: "USD",
    amount: intlCents,
    displayPrice: formatPrice("USD", intlCents),
    internationalEnabled,
    isAvailable: internationalEnabled,
    paymentHint: "PayPal & International Cards (Visa, Mastercard, Amex)",
  };
}
