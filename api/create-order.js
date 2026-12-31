import crypto from "crypto";
import { hashAppSetId, parseJsonBody, saveOrderMeta } from "./_kv.js";
import { resolvePricing } from "./_pricing.js";

const RAZORPAY_TIMEOUT_MS = 10000;

export default async function handler(req, res) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const parsed = parseJsonBody(req);
  if (!parsed.ok) {
    return res.status(400).json({ error: "Invalid JSON body" });
  }

  const rawAppSetId = parsed.data.appSetId;
  const appSetId =
    typeof rawAppSetId === "string" ? rawAppSetId.trim() : "";

  if (!appSetId || appSetId.length > 256) {
    return res.status(400).json({ error: "Valid appSetId required" });
  }

  const keyId = (process.env.RAZORPAY_KEY_ID || "").trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
  const hmacSecret = (process.env.ENTITLEMENT_HMAC_SECRET || "").trim();

  if (!keyId || !keySecret || !hmacSecret) {
    return res.status(500).json({ error: "Server configuration missing" });
  }

  if (!keyId.startsWith("rzp_live_") && !keyId.startsWith("rzp_test_")) {
    return res.status(500).json({ error: "Invalid Razorpay key format" });
  }

  const pricing = resolvePricing(req);
  if (!pricing.isAvailable) {
    return res.status(403).json({
      error: "International payments are not enabled yet",
      country: pricing.country,
      internationalEnabled: false,
    });
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), RAZORPAY_TIMEOUT_MS);

  try {
    const appSetHash = hashAppSetId(appSetId);
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const receipt = `at_1m_${crypto.randomBytes(6).toString("hex")}`;

    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: pricing.amount,
        currency: pricing.currency,
        receipt,
        notes: {
          app: "AlamTola TV",
          plan: "1_month_pass",
          country: pricing.country,
          currency: pricing.currency,
          amount: String(pricing.amount),
          appSetHash,
        },
      }),
      signal: controller.signal,
    });

    const order = await rzpRes.json().catch(() => ({}));
    if (!rzpRes.ok || !order?.id) {
      return res.status(502).json({ error: "Razorpay order failed" });
    }

    await saveOrderMeta(order.id, {
      country: pricing.country,
      region: pricing.region,
      currency: order.currency,
      amount: order.amount,
      appSetHash,
      createdAt: Date.now(),
    }).catch(() => {});

    return res.status(200).json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId,
      country: pricing.country,
      displayPrice: pricing.displayPrice,
      plan: "1_month_pass",
    });
  } catch {
    return res.status(500).json({ error: "Internal error" });
  } finally {
    clearTimeout(timeoutId);
  }
}
