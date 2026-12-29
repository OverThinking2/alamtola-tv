import { RefreshCw, ShieldCheck, Smartphone } from 'lucide-react';

export function PassAndRestoreSection() {
  return (
    <section
      id="pass-restore"
      aria-labelledby="pass-restore-heading"
      className="w-full max-w-[920px] mx-auto scroll-mt-20"
    >
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 px-1">
        <div>
          <p className="text-[13px] font-medium text-[#8E8E93]">
            Direct-APK Access
          </p>
          <h2
            id="pass-restore-heading"
            className="mt-1 text-balance text-[clamp(1.5rem,3vw,2rem)] font-semibold tracking-[-0.028em] text-white"
          >
            ₹10 Pass &amp; Auto-Restore
          </h2>
        </div>
        <p className="text-[13px] text-[#8E8E93] tabular-nums">
          ₹10 / 30 days · Server-verified
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
        <article className="apple-glass-card rounded-[26px] p-7 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#1C1C1E] border border-white/10 text-white">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>

            <h3 className="mt-5 text-[19px] font-semibold tracking-[-0.02em] text-white">
              ₹10 Monthly Pass
            </h3>

            <p className="mt-2.5 text-[15px] leading-[1.6] text-[#8E8E93]">
              Unlock 30 days of Watch Now access directly inside the AlamTola TV
              APK via Razorpay checkout. Every payment is verified server-side
              before playback unlocks—no secret keys are stored in the app or
              website.
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-white/[0.08] flex items-center gap-2 text-[13px] text-white/75 tabular-nums">
            <span>₹10 INR</span>
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
            <span>30-day pass</span>
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
            <span>No auto-renewal trap</span>
          </div>
        </article>

        <article className="apple-glass-card rounded-[26px] p-7 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#1C1C1E] border border-white/10 text-white">
              <RefreshCw className="h-5 w-5" aria-hidden="true" />
            </div>

            <h3 className="mt-5 text-[19px] font-semibold tracking-[-0.02em] text-white">
              Automatic Startup Restore
            </h3>

            <p className="mt-2.5 text-[15px] leading-[1.6] text-[#8E8E93]">
              Reinstalled the APK or cleared app data? On startup, AlamTola TV
              checks your device&apos;s Play Services App Set ID automatically
              and restores any active pass in the background.
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-white/[0.08] flex items-center gap-2 text-[13px] text-white/75">
            <Smartphone className="h-4 w-4 text-[#8E8E93] shrink-0" aria-hidden="true" />
            <span>Need a manual sync? Tap Restore inside the paywall sheet.</span>
          </div>
        </article>
      </div>
    </section>
  );
}
