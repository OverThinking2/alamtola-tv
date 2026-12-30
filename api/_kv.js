import crypto from "crypto";

const KV_TIMEOUT_MS = 8000;
const DAY_SECONDS = 86400;
const MAX_APP_SET_ID_LENGTH = 256;

function getKvConfig() {
  const url = (
    process.env.KV_REST_API_URL ||
    process.env.UPSTASH_REDIS_REST_URL ||
    ""
  )
    .trim()
    .replace(/\/+$/, "");
  const token = (
    process.env.KV_REST_API_TOKEN ||
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    ""
  ).trim();

  if (!url || !token) {
    throw new Error("Missing KV/Redis REST environment variables");
  }

  return { url, token };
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

    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.error) {
      throw new Error(data.error || `KV request failed (${res.status})`);
    }

    return data.result;
  } finally {
    clearTimeout(timeoutId);
  }
}

export function parseJsonBody(req) {
  if (req.body === undefined || req.body === null) {
    return { ok: true, data: {} };
  }

  if (typeof req.body === "string") {
    try {
      const parsed = JSON.parse(req.body);
      if (parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)) {
        return { ok: true, data: parsed };
      }
      return { ok: false, data: null };
    } catch {
      return { ok: false, data: null };
    }
  }

  if (typeof req.body === "object" && !Array.isArray(req.body)) {
    return { ok: true, data: req.body };
  }

  return { ok: false, data: null };
}

export function hashAppSetId(appSetId) {
  if (typeof appSetId !== "string") {
    throw new Error("Invalid appSetId");
  }

  const trimmed = appSetId.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_APP_SET_ID_LENGTH) {
    throw new Error("Invalid appSetId");
  }

  const secret = process.env.ENTITLEMENT_HMAC_SECRET?.trim();
  if (!secret) {
    throw new Error("Missing ENTITLEMENT_HMAC_SECRET");
  }

  return crypto
    .createHmac("sha256", secret)
    .update(trimmed)
    .digest("hex");
}

export async function saveEntitlement(keyHash, record) {
  const ttlSeconds = Math.max(
    DAY_SECONDS,
    Math.ceil((record.expiresAtEpochMillis - Date.now()) / 1000) + 7 * DAY_SECONDS
  );

  await kvCommand([
    "SET",
    `entitlement:${keyHash}`,
    JSON.stringify(record),
    "EX",
    ttlSeconds,
  ]);
}

export async function getEntitlement(keyHash) {
  const raw = await kvCommand(["GET", `entitlement:${keyHash}`]);
  if (!raw) {
    return null;
  }

  if (typeof raw === "string") {
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  return raw;
}

export async function claimPayment(paymentId, orderId, keyHash) {
  const payload = JSON.stringify({
    orderId,
    keyHash,
    claimedAt: Date.now(),
  });

  const result = await kvCommand([
    "SET",
    `payment_used:${paymentId}`,
    payload,
    "EX",
    90 * DAY_SECONDS,
    "NX",
  ]);

  return result === "OK";
}

export async function releasePaymentClaim(paymentId) {
  await kvCommand(["DEL", `payment_used:${paymentId}`]);
}

export async function claimTrial(keyHash, meta = {}) {
  const payload = JSON.stringify({
    ...meta,
    claimedAt: typeof meta.claimedAt === "number" ? meta.claimedAt : Date.now(),
  });

  const result = await kvCommand([
    "SET",
    `trial_used:${keyHash}`,
    payload,
    "NX",
  ]);

  return result === "OK";
}

export async function releaseTrialClaim(keyHash) {
  await kvCommand(["DEL", `trial_used:${keyHash}`]);
}

export async function markTrialUsed(keyHash, reason = "paid", markedAt = Date.now()) {
  const payload = JSON.stringify({
    reason,
    markedAt,
  });

  const result = await kvCommand([
    "SET",
    `trial_used:${keyHash}`,
    payload,
    "NX",
  ]);

  return result === "OK";
}

export async function saveOrderMeta(orderId, meta) {
  await kvCommand([
    "SET",
    `order_meta:${orderId}`,
    JSON.stringify(meta),
    "EX",
    DAY_SECONDS,
  ]);
}

export async function getOrderMeta(orderId) {
  const raw = await kvCommand(["GET", `order_meta:${orderId}`]);
  if (!raw) {
    return null;
  }

  if (typeof raw === "string") {
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  return raw;
}

