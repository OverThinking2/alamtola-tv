import { getEntitlement, hashAppSetId } from "./_kv.js";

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
      return res.status(400).json({ active: false, expiresAtEpochMillis: 0 });
    }

    const keyHash = hashAppSetId(appSetId);
    const record = await getEntitlement(keyHash);
    const now = Date.now();

    if (
      record &&
      typeof record.expiresAtEpochMillis === "number" &&
      record.expiresAtEpochMillis > now
    ) {
      return res.status(200).json({
        active: true,
        expiresAtEpochMillis: record.expiresAtEpochMillis,
      });
    }

    return res.status(200).json({ active: false, expiresAtEpochMillis: 0 });
  } catch {
    return res.status(500).json({ active: false, expiresAtEpochMillis: 0 });
  }
}
