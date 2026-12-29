import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { VersionManifest } from '../utils/versionManifest';

interface ReleaseAndFaqSectionProps {
  manifest: VersionManifest;
}

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'paywall-status',
    question: 'Is the ₹10 paywall active right now or in test mode?',
    answer:
      'Paywall enforcement is controlled remotely via Firebase Remote Config (paywall_enabled, defaulting to false during testing, alongside remote_confirmation_enabled). When paywall_enabled is off, playback stays unlocked automatically. When enabled, Watch Now checks your 30-day pass status.',
  },
  {
    id: 'auto-restore',
    question: 'What happens if I reinstall the APK or clear app data?',
    answer:
      'After the splash screen renders, AlamTola TV fetches your device App Set ID and runs an automatic entitlement check in the background. If your 30-day pass is still active on the same device, access is restored without needing to pay again.',
  },
  {
    id: 'manual-restore',
    question: 'My payment succeeded, how do I restore access?',
    answer:
      'Make sure your device is online, open any title in AlamTola TV, and tap Restore inside the paywall bottom sheet to re-sync your entitlement immediately. If you recently switched devices or reset Play Services IDs, contact support with your Razorpay payment ID.',
  },
  {
    id: 'security-model',
    question: 'Are any Razorpay or database secrets stored in the APK or site?',
    answer:
      'No. Order creation, payment signature verification, and entitlement lookups all happen on the backend server. Neither the website nor the Android APK stores Razorpay secret keys, HMAC secrets, or KV credentials.',
  },
];

function splitChangelog(changelog: string): string[] {
  const cleaned = changelog.replace(/\.$/, '').trim();
  if (!cleaned) {
    return [];
  }
  return cleaned
    .split(/,\s*(?:and\s+)?|\s+and\s+/i)
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => item.charAt(0).toUpperCase() + item.slice(1));
}

export function ReleaseAndFaqSection({ manifest }: ReleaseAndFaqSectionProps) {
  const [openFaqId, setOpenFaqId] = useState<string | null>('paywall-status');
  const highlights = splitChangelog(manifest.changelog);

  return (
    <div className="w-full max-w-[920px] mx-auto space-y-12">
      {/* Release Notes */}
      <section
        id="release-notes"
        aria-labelledby="release-notes-heading"
        className="scroll-mt-20"
      >
        <div className="apple-glass-card rounded-[28px] p-7 sm:p-10">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-white/[0.08] pb-5">
            <div>
              <p className="text-[13px] font-medium text-[#8E8E93]">
                Latest Release
              </p>
              <h2
                id="release-notes-heading"
                className="mt-1 text-[22px] sm:text-[26px] font-semibold tracking-[-0.025em] text-white"
              >
                AlamTola TV v{manifest.versionName}
              </h2>
            </div>

            <div className="flex items-center gap-2 text-[13px] text-[#8E8E93] tabular-nums">
              <span className="text-white/90 font-medium">
                Version {manifest.versionName}
              </span>
              <span aria-hidden="true" className="text-white/25">
                ·
              </span>
              <span className="font-mono">
                versionCode {manifest.latestVersionCode}
              </span>
              <span aria-hidden="true" className="text-white/25">
                ·
              </span>
              <span>{manifest.forceUpdate ? 'Required' : 'Optional update'}</span>
            </div>
          </div>

          <p className="mt-5 text-[15px] leading-[1.6] text-white/85">
            {manifest.changelog}
          </p>

          {highlights.length > 1 && (
            <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5 border-t border-white/[0.08] pt-5 text-[14px] text-[#8E8E93]">
              {highlights.map((item) => (
                <li key={item} className="flex items-baseline gap-2.5">
                  <span aria-hidden="true" className="text-white/40">
                    —
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* FAQ */}
      <section
        id="faq"
        aria-labelledby="faq-heading"
        className="scroll-mt-20"
      >
        <div className="mb-5 px-1">
          <p className="text-[13px] font-medium text-[#8E8E93]">
            Status &amp; Transparency
          </p>
          <h2
            id="faq-heading"
            className="mt-1 text-balance text-[clamp(1.5rem,3vw,2rem)] font-semibold tracking-[-0.028em] text-white"
          >
            Frequently Asked Questions
          </h2>
        </div>

        <div className="apple-glass-card rounded-[28px] divide-y divide-white/[0.08] overflow-hidden">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openFaqId === item.id;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  className="flex min-h-[56px] w-full items-center justify-between gap-4 px-6 py-4 sm:px-8 sm:py-5 text-left transition-colors duration-150 hover:bg-white/[0.03] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white cursor-pointer"
                >
                  <span className="text-[15px] sm:text-[16px] font-medium tracking-[-0.01em] text-white">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#8E8E93] shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isOpen ? 'rotate-180 text-white' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <div
                    id={`faq-panel-${item.id}`}
                    className="px-6 pb-5 sm:px-8 sm:pb-6 text-[14px] sm:text-[15px] leading-[1.65] text-[#8E8E93]"
                  >
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
