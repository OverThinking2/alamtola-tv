import { useEffect, useState } from 'react';
import { ArrowLeft, Check, Copy } from 'lucide-react';
import { getMediaTypeLabel, type MediaType } from '../utils/deepLink';

interface BridgeCardProps {
  type: MediaType;
  id: string;
  title: string | null;
  deepLinkUri: string;
  onShowLanding: () => void;
}

export function BridgeCard({
  type,
  id,
  title,
  deepLinkUri,
  onShowLanding,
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
    title ?? (type === 'tv' ? 'Open this series' : 'Open this movie');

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
      className="frosted-glass-panel animate-card-enter w-full max-w-[520px] rounded-[28px] p-8 sm:p-11"
    >
      <div className="flex flex-col items-center text-center">
        <div className="flex items-center gap-2 text-[13px] font-medium text-white/60 tabular-nums">
          <span>{mediaLabel}</span>
          <span aria-hidden="true" className="text-white/30">
            ·
          </span>
          <span>TMDB {id}</span>
        </div>

        <h1
          className={`mt-4 text-balance font-semibold tracking-[-0.03em] text-white leading-[1.08] ${
            title
              ? 'text-[clamp(1.85rem,4.5vw,2.65rem)]'
              : 'text-[clamp(1.7rem,4vw,2.25rem)]'
          }`}
        >
          {displayTitle}
        </h1>

        <p className="mt-3 text-[15px] leading-[1.55] text-white/65 max-w-[36ch]">
          Opening this {type === 'tv' ? 'series' : 'movie'} directly in the
          AlamTola TV app on Android.
        </p>

        <div className="mt-8 flex w-full flex-col items-center gap-3">
          <a
            href={deepLinkUri}
            className="inline-flex min-h-[52px] w-full sm:w-auto sm:min-w-[248px] items-center justify-center gap-2.5 rounded-full bg-white px-8 py-3.5 text-[15px] font-semibold tracking-[-0.01em] text-black shadow-[0_8px_28px_rgba(255,255,255,0.14)] transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-white/90 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white whitespace-nowrap shrink-0"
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
        </div>

        <p className="mt-5 max-w-[38ch] text-[13px] leading-[1.55] text-white/58">
          If the app doesn&apos;t open automatically, tap the button above or
          install AlamTola TV.
        </p>
      </div>

      <div className="mt-8 border-t border-white/[0.09] pt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <span
          className="font-mono text-[12px] text-white/50 truncate tabular-nums"
          title={deepLinkUri}
        >
          {deepLinkUri}
        </span>

        <div className="flex items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-[13px] font-medium text-white/70 transition-colors duration-150 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded-md whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-white" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy link</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onShowLanding}
            className="inline-flex min-h-[40px] items-center gap-1 text-[13px] font-medium text-white/58 transition-colors duration-150 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded-md whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Guide</span>
          </button>
        </div>
      </div>
    </section>
  );
}
