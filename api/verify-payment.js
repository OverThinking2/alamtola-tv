import crypto from "crypto";
import {
  hashAppSetId,
  saveEntitlement,
  isPaymentUsed,
  markPaymentUsed,
} from "./_kv.js";

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      appSetId,
    } = req.body || {};

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !appSetId) {
      return res.status(400).json({ verified: false, error: "Missing fields" });
    }

    const expectedSig = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const valid =
      expectedSig.length === razorpay_signature.length &&
      crypto.timingSafeEqual(Buffer.from(expectedSig), Buffer.from(razorpay_signature));

    if (!valid) {
      return res.status(401).json({ verified: false, error: "Invalid signature" });
    }

    if (await isPaymentUsed(razorpay_payment_id)) {
      return res.status(409).json({ verified: false, error: "Payment already redeemed" });
    }

    const now = Date.now();
    const expiresAtEpochMillis = now + THIRTY_DAYS_MS;
    const keyHash = hashAppSetId(appSetId);

    await markPaymentUsed(razorpay_payment_id, razorpay_order_id);
    await saveEntitlement(keyHash, {
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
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
