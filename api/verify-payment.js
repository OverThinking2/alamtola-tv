import crypto from "crypto";
import {
  claimPaymentUsed,
  hashAppSetId,
  saveEntitlement,
} from "./_kv.js";

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
const HEX_SHA256_PATTERN = /^[a-f0-9]{64}$/i;
const RAZORPAY_ID_PATTERN = /^[A-Za-z0-9_]{6,80}$/;

function parseJsonBody(body) {
  if (!body) return {};
  if (typeof body === "string") {
    try {
      return JSON.parse(body);
    } catch {
      return {};
    }
  }
  return typeof body === "object" ? body : {};
}

export default async function handler(req, res) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const body = parseJsonBody(req.body);
    const orderId =
      typeof body.razorpay_order_id === "string"
        ? body.razorpay_order_id.trim()
        : "";
    const paymentId =
      typeof body.razorpay_payment_id === "string"
        ? body.razorpay_payment_id.trim()
        : "";
    const signature =
      typeof body.razorpay_signature === "string"
        ? body.razorpay_signature.trim()
        : "";
    const appSetId =
      typeof body.appSetId === "string" ? body.appSetId.trim() : "";

    if (
      !orderId ||
      !paymentId ||
      !signature ||
      !appSetId ||
      appSetId.length > 256 ||
      !RAZORPAY_ID_PATTERN.test(orderId) ||
      !RAZORPAY_ID_PATTERN.test(paymentId)
    ) {
      return res.status(400).json({ verified: false, error: "Missing fields" });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
    if (!keySecret) {
      return res.status(500).json({ verified: false, error: "Verification error" });
    }

    const expectedSig = crypto
      .createHmac("sha256", keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    const sigNormalized = signature.toLowerCase();
    const valid =
      HEX_SHA256_PATTERN.test(sigNormalized) &&
      expectedSig.length === sigNormalized.length &&
      crypto.timingSafeEqual(
        Buffer.from(expectedSig, "utf8"),
        Buffer.from(sigNormalized, "utf8")
      );

    if (!valid) {
      return res.status(401).json({ verified: false, error: "Invalid signature" });
    }

    const claimed = await claimPaymentUsed(paymentId, orderId);
    if (!claimed) {
      return res
        .status(409)
        .json({ verified: false, error: "Payment already redeemed" });
    }

    const now = Date.now();
    const expiresAtEpochMillis = now + THIRTY_DAYS_MS;
    const keyHash = hashAppSetId(appSetId);

    await saveEntitlement(keyHash, {
      orderId,
      paymentId,
      expiresAtEpochMillis,
      updatedAt: now,
    });

    return res.status(200).json({
      verified: true,
      plan: "1_month_pass",
      expiresAtEpochMillis,
    });
  } catch {
    return res.status(500).json({ verified: false, error: "Verification error" });
  }
}
