import { Download } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { PassAndRestoreSection } from './PassAndRestoreSection';
import { ReleaseAndFaqSection } from './ReleaseAndFaqSection';
import type { VersionManifest } from '../utils/versionManifest';

interface LandingViewProps {
  invalidIdProvided: boolean;
  manifest: VersionManifest;
}

export function LandingView({
  invalidIdProvided,
  manifest,
}: LandingViewProps) {
  return (
    <div className="animate-cinematic-enter w-full space-y-16 sm:space-y-20 py-4 sm:py-8">
      {/* Hero & Direct APK Download */}
      <section
        aria-label="AlamTola TV download"
        className="flex flex-col items-center text-center max-w-[680px] mx-auto px-2"
      >
        <BrandMark size="hero" />

        <p className="mt-4 text-balance text-[clamp(1.05rem,2.4vw,1.25rem)] font-normal tracking-[-0.01em] text-[#8E8E93] max-w-[36ch]">
          Watch movies &amp; series seamlessly.
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-[13px] font-medium text-[#8E8E93] tabular-nums">
          <span className="text-white/90">Version {manifest.versionName}</span>
          <span aria-hidden="true" className="text-white/25">
            ·
          </span>
          <span className="font-mono">versionCode {manifest.latestVersionCode}</span>
          <span aria-hidden="true" className="text-white/25">
            ·
          </span>
          <span>Android APK</span>
        </div>

        {invalidIdProvided && (
          <p
            role="alert"
            className="apple-pill-surface mt-6 rounded-full px-4 py-2 text-[12.5px] text-white/85"
          >
            This link is missing a valid TMDB ID.
          </p>
        )}

        <div className="mt-8 flex flex-col items-center gap-3 w-full sm:w-auto">
          <a
            href={manifest.apkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[54px] w-full sm:w-auto sm:min-w-[260px] items-center justify-center gap-2.5 rounded-full bg-white px-8 py-3.5 text-[15px] font-semibold tracking-[-0.015em] text-black shadow-[0_10px_36px_rgba(255,255,255,0.18)] transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-white/90 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Download v{manifest.versionName} APK</span>
          </a>

          <p className="text-[12.5px] text-[#8E8E93]">
            Direct GitHub release · Installs cleanly over previous builds
          </p>
        </div>
      </section>

      <PassAndRestoreSection />

      <ReleaseAndFaqSection manifest={manifest} />
    </div>
  );
}
