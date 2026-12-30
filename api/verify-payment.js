import crypto from "crypto";
import {
  claimPayment,
  getEntitlement,
  getOrderMeta,
  hashAppSetId,
  markTrialUsed,
  parseJsonBody,
  releasePaymentClaim,
  saveEntitlement,
} from "./_kv.js";

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export default async function handler(req, res) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const parsed = parseJsonBody(req);
  if (!parsed.ok) {
    return res.status(400).json({ verified: false, error: "Invalid JSON body" });
  }

  const orderId =
    typeof parsed.data.razorpay_order_id === "string"
      ? parsed.data.razorpay_order_id.trim()
      : "";
  const paymentId =
    typeof parsed.data.razorpay_payment_id === "string"
      ? parsed.data.razorpay_payment_id.trim()
      : "";
  const signature =
    typeof parsed.data.razorpay_signature === "string"
      ? parsed.data.razorpay_signature.trim()
      : "";
  const appSetId =
    typeof parsed.data.appSetId === "string" ? parsed.data.appSetId.trim() : "";

  if (
    !orderId ||
    !paymentId ||
    !signature ||
    !appSetId ||
    appSetId.length > 256 ||
    orderId.length > 128 ||
    paymentId.length > 128
  ) {
    return res.status(400).json({ verified: false, error: "Missing fields" });
  }

  const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
  const hmacSecret = (process.env.ENTITLEMENT_HMAC_SECRET || "").trim();

  if (!keySecret || !hmacSecret) {
    return res.status(500).json({ verified: false, error: "Server config error" });
  }

  let lockedPaymentId = null;

  try {
    const expectedSig = crypto
      .createHmac("sha256", keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    const expectedBuf = Buffer.from(expectedSig, "utf8");
    const actualBuf = Buffer.from(signature, "utf8");

    const valid =
      expectedBuf.length === actualBuf.length &&
      crypto.timingSafeEqual(expectedBuf, actualBuf);

    if (!valid) {
      return res.status(401).json({ verified: false, error: "Invalid signature" });
    }

    const keyHash = hashAppSetId(appSetId);
    const claimed = await claimPayment(paymentId, orderId, keyHash);
    if (!claimed) {
      return res
        .status(409)
        .json({ verified: false, error: "Payment already redeemed" });
    }

    lockedPaymentId = paymentId;

    const orderMeta = await getOrderMeta(orderId).catch(() => null);
    const now = Date.now();
    const existing = await getEntitlement(keyHash);
    const existingExpiry = Number(existing?.expiresAtEpochMillis) || 0;
    const baseTime = existingExpiry > now ? existingExpiry : now;
    const expiresAtEpochMillis = baseTime + THIRTY_DAYS_MS;

    let trialMarked = false;
    try {
      await markTrialUsed(keyHash, "paid", now);
      trialMarked = true;
    } catch {
      trialMarked = false;
    }

    await saveEntitlement(keyHash, {
      orderId,
      paymentId,
      expiresAtEpochMillis,
      updatedAt: now,
      trialMarked,
      country: orderMeta?.country || "IN",
      currency: orderMeta?.currency || "INR",
      amount: Number(orderMeta?.amount) || 1000,
    });

    lockedPaymentId = null;

    return res.status(200).json({
      verified: true,
      plan: "1_month_pass",
      expiresAtEpochMillis,
    });
  } catch {
    if (lockedPaymentId !== null) {
      await releasePaymentClaim(lockedPaymentId).catch(() => {});
    }
    return res.status(500).json({ verified: false, error: "Verification error" });
  }
}
