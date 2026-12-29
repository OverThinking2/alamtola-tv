import crypto from "crypto";

const KV_URL = process.env.KV_REST_API_URL;
const KV_TOKEN = process.env.KV_REST_API_TOKEN;
const HMAC_SECRET = process.env.ENTITLEMENT_HMAC_SECRET || "";

export function hashAppSetId(appSetId) {
  return crypto
    .createHmac("sha256", HMAC_SECRET)
    .update(String(appSetId).trim())
    .digest("hex");
}

async function kvCommand(command) {
  const res = await fetch(KV_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${KV_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
  });
  const data = await res.json();
  if (!res.ok || data.error) {
    throw new Error(data.error || "KV request failed");
  }
  return data.result;
}

export async function getEntitlement(keyHash) {
  const raw = await kvCommand(["GET", `entitlement:${keyHash}`]);
  if (!raw) return null;
  return typeof raw === "string" ? JSON.parse(raw) : raw;
}

export async function saveEntitlement(keyHash, record) {
  const ttlSec = Math.max(60, Math.ceil((record.expiresAtEpochMillis - Date.now()) / 1000));
  await kvCommand(["SET", `entitlement:${keyHash}`, JSON.stringify(record), "EX", ttlSec]);
}

export async function isPaymentUsed(paymentId) {
  const exists = await kvCommand(["GET", `payment_used:${paymentId}`]);
  return Boolean(exists);
}

export async function markPaymentUsed(paymentId, orderId) {
  await kvCommand(["SET", `payment_used:${paymentId}`, orderId, "EX", 60 * 60 * 24 * 45]);
}
