import crypto from "crypto";

const KV_TIMEOUT_MS = 8000;
const PAYMENT_USED_TTL_SECONDS = 60 * 60 * 24 * 45;

function getKvConfig() {
  const url = process.env.KV_REST_API_URL?.trim();
  const token = process.env.KV_REST_API_TOKEN?.trim();
  if (!url || !token) {
    throw new Error("KV configuration is missing");
  }
  return { url, token };
}

function getHmacSecret() {
  const secret = process.env.ENTITLEMENT_HMAC_SECRET?.trim();
  if (!secret) {
    throw new Error("ENTITLEMENT_HMAC_SECRET is not configured");
  }
  return secret;
}

export function hashAppSetId(appSetId) {
  return crypto
    .createHmac("sha256", getHmacSecret())
    .update(String(appSetId).trim())
    .digest("hex");
}

async function kvCommand(command) {
  const { url, token } = getKvConfig();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), KV_TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(command),
      signal: controller.signal,
    });
    const data = await res.json();
    if (!res.ok || data.error) {
      throw new Error(data.error || "KV request failed");
    }
    return data.result;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function getEntitlement(keyHash) {
  const raw = await kvCommand(["GET", `entitlement:${keyHash}`]);
  if (!raw) return null;
  return typeof raw === "string" ? JSON.parse(raw) : raw;
}

export async function saveEntitlement(keyHash, record) {
  const ttlSec = Math.max(
    60,
    Math.ceil((record.expiresAtEpochMillis - Date.now()) / 1000)
  );
  await kvCommand([
    "SET",
    `entitlement:${keyHash}`,
    JSON.stringify(record),
    "EX",
    ttlSec,
  ]);
}

export async function isPaymentUsed(paymentId) {
  const exists = await kvCommand(["GET", `payment_used:${paymentId}`]);
  return Boolean(exists);
}

export async function markPaymentUsed(paymentId, orderId) {
  await kvCommand([
    "SET",
    `payment_used:${paymentId}`,
    orderId,
    "EX",
    PAYMENT_USED_TTL_SECONDS,
  ]);
}

export async function claimPaymentUsed(paymentId, orderId) {
  const result = await kvCommand([
    "SET",
    `payment_used:${paymentId}`,
    orderId,
    "EX",
    PAYMENT_USED_TTL_SECONDS,
    "NX",
  ]);
  return result === "OK";
}
