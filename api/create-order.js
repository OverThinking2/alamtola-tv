import crypto from "crypto";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  try {
    const { appSetId } = req.body || {};
    if (!appSetId || typeof appSetId !== "string") {
      return res.status(400).json({ error: "appSetId required" });
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const receipt = `at_1m_${crypto.randomBytes(6).toString("hex")}`;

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
    });

    const order = await rzpRes.json();
    if (!rzpRes.ok) {
      return res.status(502).json({ error: "Razorpay order failed" });
    }

    return res.status(200).json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId,
    });
  } catch {
    return res.status(500).json({ error: "Internal error" });
  }
}
