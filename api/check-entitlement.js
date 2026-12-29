import { getEntitlement, hashAppSetId, parseJsonBody } from "./_kv.js";

export default async function handler(req, res) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const parsed = parseJsonBody(req);
  if (!parsed.ok) {
    return res.status(400).json({ active: false, expiresAtEpochMillis: 0 });
  }

  const rawAppSetId = parsed.data.appSetId;
  const appSetId =
    typeof rawAppSetId === "string" ? rawAppSetId.trim() : "";

  if (!appSetId || appSetId.length > 256) {
    return res.status(400).json({ active: false, expiresAtEpochMillis: 0 });
  }

  try {
    const keyHash = hashAppSetId(appSetId);
    const record = await getEntitlement(keyHash);
    const expiresAt = Number(record?.expiresAtEpochMillis) || 0;

    if (expiresAt > Date.now()) {
      return res.status(200).json({
        active: true,
        expiresAtEpochMillis: expiresAt,
      });
    }

    return res.status(200).json({ active: false, expiresAtEpochMillis: 0 });
  } catch {
    return res.status(500).json({ active: false, expiresAtEpochMillis: 0 });
  }
}
