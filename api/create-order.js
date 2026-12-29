import crypto from "crypto";

const RAZORPAY_TIMEOUT_MS = 10000;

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
    const rawAppSetId = body.appSetId;
    const appSetId =
      typeof rawAppSetId === "string" ? rawAppSetId.trim() : "";

    if (!appSetId || appSetId.length > 256) {
      return res.status(400).json({ error: "appSetId required" });
    }

    const keyId = process.env.RAZORPAY_KEY_ID?.trim();
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
    if (!keyId || !keySecret) {
      return res.status(500).json({ error: "Razorpay credentials are not configured" });
    }

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const receipt = `at_1m_${crypto.randomBytes(6).toString("hex")}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), RAZORPAY_TIMEOUT_MS);

    try {
      const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: 1000, // ₹10 in paise
          currency: "INR",
          receipt,
          notes: {
            app: "AlamTola TV",
            versionCode: "9",
            plan: "1_month_pass",
          },
        }),
        signal: controller.signal,
      });

      const order = await rzpRes.json();
      if (!rzpRes.ok || !order?.id) {
        return res.status(502).json({ error: "Razorpay order failed" });
      }

      return res.status(200).json({
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId,
      });
    } finally {
      clearTimeout(timeoutId);
    }
  } catch {
    return res.status(500).json({ error: "Internal error" });
  }
}
