import { getEntitlement, hashAppSetId } from "./_kv.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  try {
    const { appSetId } = req.body || {};
    if (!appSetId || typeof appSetId !== "string") {
      return res.status(400).json({ active: false, expiresAtEpochMillis: 0 });
    }

    const keyHash = hashAppSetId(appSetId);
    const record = await getEntitlement(keyHash);
    const now = Date.now();

    if (record && record.expiresAtEpochMillis > now) {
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
