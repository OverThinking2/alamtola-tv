import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { getMediaTypeLabel, type MediaType } from '../utils/deepLink';

interface BridgeCardProps {
  type: MediaType;
  id: string;
  title: string | null;
  deepLinkUri: string;
}

export function BridgeCard({
  type,
  id,
  title,
  deepLinkUri,
}: BridgeCardProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) {
      return;
    }
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const mediaLabel = getMediaTypeLabel(type);
  const displayTitle =
    title ?? (type === 'tv' ? 'AlamTola TV Series' : 'AlamTola TV Movie');

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      const textArea = document.createElement('textarea');
      textArea.value = window.location.href;
      textArea.setAttribute('readonly', '');
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
    }
  };

  return (
    <section
      aria-label="Open title in AlamTola TV"
      className="apple-glass-card animate-cinematic-enter relative w-full max-w-[440px] rounded-[32px] p-7 sm:p-10"
    >
      <div className="flex flex-col items-center text-center">
        {/* Translucent pill badge */}
        <div className="apple-pill-surface inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12px] font-medium text-white/90 tabular-nums">
          <span>{mediaLabel}</span>
          <span aria-hidden="true" className="text-white/25">
            ·
          </span>
          <span className="text-[#8E8E93]">TMDB {id}</span>
        </div>

        {/* Bold movie / series title */}
        <h1 className="mt-6 text-balance text-[clamp(1.9rem,5vw,2.6rem)] font-bold tracking-[-0.032em] leading-[1.08] text-white">
          {displayTitle}
        </h1>

        {/* Full-width crisp white rounded pill button */}
        <a
          href={deepLinkUri}
          className="mt-8 inline-flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-[15px] font-semibold tracking-[-0.015em] text-black shadow-[0_10px_32px_rgba(255,255,255,0.16)] transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-white/90 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white whitespace-nowrap"
        >
          <svg
            aria-hidden="true"
            width="13"
            height="13"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="shrink-0"
          >
            <path
              d="M4.5 2.9C4.5 2.26 5.21 1.88 5.75 2.22L13.1 6.82C13.61 7.14 13.61 7.88 13.1 8.2L5.75 12.8C5.21 13.14 4.5 12.76 4.5 12.12V2.9Z"
              fill="currentColor"
            />
          </svg>
          <span>Open in AlamTola TV</span>
        </a>

        {/* Subtle frosted pill note */}
        <p className="apple-pill-surface mt-4 w-full rounded-full px-4 py-2.5 text-[12.5px] leading-[1.4] text-[#8E8E93]">
          Opening app automatically... Tap the button if nothing happens.
        </p>

        {/* Quiet share utility */}
        <button
          type="button"
          onClick={handleCopyLink}
          className="mt-5 inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-medium text-[#8E8E93] transition-colors duration-150 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer whitespace-nowrap"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-white" aria-hidden="true" />
              <span className="text-white">Link copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copy link</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
}
