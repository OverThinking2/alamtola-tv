import {
  claimTrial,
  getEntitlement,
  hashAppSetId,
  parseJsonBody,
  releaseTrialClaim,
  saveEntitlement,
} from "./_kv.js";

const DAY_MS = 24 * 60 * 60 * 1000;

function getFreeTrialDays() {
  const raw = (process.env.FREE_TRIAL_DAYS || "").trim();
  if (!raw || !/^\d+$/.test(raw)) {
    return 0;
  }
  const days = Number(raw);
  return days > 0 ? Math.min(days, 365) : 0;
}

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

  let claimedTrialKeyHash = null;

  try {
    const keyHash = hashAppSetId(appSetId);
    const record = await getEntitlement(keyHash);
    const now = Date.now();
    const expiresAt = Number(record?.expiresAtEpochMillis) || 0;

    if (expiresAt > now) {
      return res.status(200).json({
        active: true,
        expiresAtEpochMillis: expiresAt,
      });
    }

    const trialDays = getFreeTrialDays();
    if (trialDays > 0) {
      const trialClaimed = await claimTrial(keyHash, {
        source: "free_trial",
        days: trialDays,
        claimedAt: now,
      });

      if (trialClaimed) {
        claimedTrialKeyHash = keyHash;
        const trialExpiry = now + trialDays * DAY_MS;
        await saveEntitlement(keyHash, {
          plan: "free_trial",
          expiresAtEpochMillis: trialExpiry,
          updatedAt: now,
        });
        claimedTrialKeyHash = null;

        return res.status(200).json({
          active: true,
          expiresAtEpochMillis: trialExpiry,
        });
      }
    }

    return res.status(200).json({ active: false, expiresAtEpochMillis: 0 });
  } catch {
    if (claimedTrialKeyHash !== null) {
      await releaseTrialClaim(claimedTrialKeyHash).catch(() => {});
    }
    return res.status(500).json({ active: false, expiresAtEpochMillis: 0 });
  }
}
