import crypto from "crypto";
import { hashAppSetId, parseJsonBody, saveEntitlement } from "./_kv.js";

const DAY_MS = 86400000;
const MAX_APP_SET_ID_LENGTH = 256;
const MIN_DAYS = 1;
const MAX_DAYS = 3650;

export default async function handler(req, res) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const expectedSecret = (process.env.ADMIN_SECRET || "").trim();
  if (!expectedSecret) {
    return res.status(500).json({ error: "Server configuration missing" });
  }

  const parsed = parseJsonBody(req);
  if (!parsed.ok) {
    return res.status(400).json({ error: "Invalid JSON body" });
  }

  const rawAdminSecret = parsed.data.adminSecret;
  if (typeof rawAdminSecret !== "string" || rawAdminSecret.length === 0) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const expectedBuf = Buffer.from(expectedSecret, "utf8");
  const actualBuf = Buffer.from(rawAdminSecret, "utf8");
  const authorized =
    expectedBuf.length === actualBuf.length &&
    crypto.timingSafeEqual(expectedBuf, actualBuf);

  if (!authorized) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const rawAppSetId = parsed.data.appSetId;
  const cleanId =
    typeof rawAppSetId === "string" ? rawAppSetId.trim() : "";

  if (!cleanId || cleanId.length > MAX_APP_SET_ID_LENGTH) {
    return res.status(400).json({ error: "Valid appSetId required" });
  }

  const rawDays =
    parsed.data.days === undefined ? 365 : parsed.data.days;
  if (
    typeof rawDays !== "number" ||
    !Number.isFinite(rawDays) ||
    rawDays < MIN_DAYS ||
    rawDays > MAX_DAYS
  ) {
    return res
      .status(400)
      .json({ error: "days must be a number between 1 and 3650" });
  }

  try {
    const keyHash = hashAppSetId(cleanId);
    const now = Date.now();
    const expiresAtEpochMillis = now + Math.round(rawDays * DAY_MS);

    await saveEntitlement(keyHash, {
      orderId: "vip_manual_grant",
      paymentId: `vip_${now}`,
      expiresAtEpochMillis,
      updatedAt: now,
    });

    return res.status(200).json({
      granted: true,
      days: rawDays,
      expiresAtEpochMillis,
    });
  } catch {
    return res.status(500).json({ error: "Internal error" });
  }
}
