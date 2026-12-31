const ISO_COUNTRY_PATTERN = /^[A-Z]{2}$/;
const DEFAULT_INDIA_PAISE = 1000;
const MIN_MINOR_AMOUNT = 100;

function parseMinorAmount(rawValue, fallback) {
  const trimmed = typeof rawValue === "string" ? rawValue.trim() : "";
  if (!trimmed || !/^\d+$/.test(trimmed)) {
    return fallback;
  }
  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed) || parsed < MIN_MINOR_AMOUNT) {
    return fallback;
  }
  return parsed;
}

function readCountryCode(req) {
  const headers = req?.headers || {};
  const raw = headers["x-vercel-ip-country"];
  const candidate = Array.isArray(raw) ? raw[0] : raw;

  if (typeof candidate !== "string") {
    return "IN";
  }

  const normalized = candidate.trim().toUpperCase();
  return ISO_COUNTRY_PATTERN.test(normalized) ? normalized : "IN";
}

export function formatPrice(_currency, minorAmount) {
  const formatted = (minorAmount / 100).toFixed(minorAmount % 100 === 0 ? 0 : 2);
  return `₹${formatted}`;
}

export function resolvePricing(req) {
  const country = readCountryCode(req);
  const indiaPaise = parseMinorAmount(
    process.env.INDIA_PRICE_INR_PAISE,
    DEFAULT_INDIA_PAISE
  );

  return {
    country,
    region: "IN",
    currency: "INR",
    amount: indiaPaise,
    displayPrice: formatPrice("INR", indiaPaise),
    internationalEnabled: false,
    isAvailable: true,
    paymentMode: "UPI",
    upiOnly: true,
    paymentHint: "UPI (Indian Bank / NRE-NRO)",
    nriUpiOption: null,
  };
}
