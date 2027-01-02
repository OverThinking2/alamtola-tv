import { resolvePricing } from "./_pricing.js";

export default async function handler(req, res) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET" && req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const pricing = resolvePricing(req);

  return res.status(200).json({
    ...pricing,
    plan: "1_month_pass",
    durationDays: 30,
  });
}
