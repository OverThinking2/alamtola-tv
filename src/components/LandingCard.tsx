import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, Check, ChevronDown, Copy } from 'lucide-react';
import {
  buildBridgeUrl,
  sanitizeIdInput,
  type MediaType,
} from '../utils/deepLink';

interface LandingCardProps {
  invalidIdProvided: boolean;
  onOpenPreview: (type: MediaType, id: string, title: string) => void;
}

const SHARE_STEPS = [
  {
    number: '01',
    heading: 'Pick a movie or series',
    detail: 'Open any title page inside AlamTola TV on your Android device.',
  },
  {
    number: '02',
    heading: 'Tap Share',
    detail: 'Send the generated bridge link over chat, SMS, or email.',
  },
  {
    number: '03',
    heading: 'Launch directly',
    detail:
      'Recipients tap the link and land right on that title inside the app.',
  },
] as const;

export function LandingCard({
  invalidIdProvided,
  onOpenPreview,
}: LandingCardProps) {
  const [builderOpen, setBuilderOpen] = useState(false);
  const [mediaType, setMediaType] = useState<MediaType>('movie');
  const [tmdbId, setTmdbId] = useState('');
  const [displayTitle, setDisplayTitle] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    if (!copiedUrl) {
      return;
    }
    const timer = window.setTimeout(() => setCopiedUrl(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copiedUrl]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!tmdbId) {
      setFormError('Enter a numeric TMDB ID to open a link preview.');
      return;
    }
    setFormError(null);
    onOpenPreview(mediaType, tmdbId, displayTitle.trim());
  };

  const handleCopyCustomUrl = async () => {
    if (!tmdbId) {
      setFormError('Enter a numeric TMDB ID to copy a shareable link.');
      return;
    }
    setFormError(null);
    const shareUrl = buildBridgeUrl(
      window.location.origin,
      window.location.pathname,
      mediaType,
      tmdbId,
      displayTitle
    );

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedUrl(true);
    } catch {
      const textArea = document.createElement('textarea');
      textArea.value = shareUrl;
      textArea.setAttribute('readonly', '');
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopiedUrl(true);
    }
  };

  return (
    <section
      aria-label="How to share a link from AlamTola TV"
      className="frosted-glass-panel animate-card-enter w-full max-w-[580px] rounded-[28px] p-8 sm:p-11"
    >
      <div>
        <p className="text-[13px] font-medium text-white/58">
          Android deep-link bridge
        </p>

        <h1 className="mt-3 text-balance text-[clamp(1.85rem,4.5vw,2.5rem)] font-semibold tracking-[-0.03em] text-white leading-[1.1]">
          Share a movie or series from AlamTola TV
        </h1>

        <p className="mt-4 text-[15px] leading-[1.6] text-white/68 max-w-[48ch]">
          Every shared link carries the title type and TMDB ID, opening the
          exact movie or series page inside your Android app automatically.
        </p>

        {invalidIdProvided && (
          <p
            role="alert"
            className="mt-5 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3 text-[13px] leading-[1.5] text-white/85"
          >
            That link didn&apos;t include a valid numeric TMDB ID. Share the
            title again from AlamTola TV or test a link below.
          </p>
        )}
      </div>

      <ol className="mt-8 divide-y divide-white/[0.09] border-t border-b border-white/[0.09]">
        {SHARE_STEPS.map((step) => (
          <li
            key={step.number}
            className="flex items-baseline gap-5 py-4 sm:py-4.5"
          >
            <span className="font-mono text-[12px] font-medium text-white/48 tabular-nums shrink-0">
              {step.number}
            </span>
            <div className="min-w-0">
              <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-white">
                {step.heading}
              </h2>
              <p className="mt-0.5 text-[14px] leading-[1.5] text-white/62">
                {step.detail}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-[12px] text-white/52 break-all">
            ?type=movie&amp;id=550&amp;title=…
          </span>

          <button
            type="button"
            onClick={() => setBuilderOpen((prev) => !prev)}
            aria-expanded={builderOpen}
            className="inline-flex min-h-[44px] items-center gap-1.5 text-[13px] font-medium text-white/82 transition-colors duration-150 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded-md whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Test a link</span>
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                builderOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>
        </div>

        {builderOpen && (
          <form
            onSubmit={handleSubmit}
            className="mt-5 border-t border-white/[0.09] pt-5 space-y-4"
            noValidate
          >
            <div className="flex items-center gap-1 rounded-xl bg-white/[0.06] p-1">
              <button
                type="button"
                onClick={() => setMediaType('movie')}
                className={`min-h-[40px] flex-1 rounded-lg px-3 py-2 text-[13px] font-medium transition-[background-color,color] duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white ${
                  mediaType === 'movie'
                    ? 'bg-white text-black'
                    : 'text-white/65 hover:text-white'
                }`}
              >
                Movie
              </button>
              <button
                type="button"
                onClick={() => setMediaType('tv')}
                className={`min-h-[40px] flex-1 rounded-lg px-3 py-2 text-[13px] font-medium transition-[background-color,color] duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white ${
                  mediaType === 'tv'
                    ? 'bg-white text-black'
                    : 'text-white/65 hover:text-white'
                }`}
              >
                TV Series
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="tmdb-id-input"
                  className="block text-[12px] font-medium text-white/65 mb-1.5"
                >
                  TMDB ID
                </label>
                <input
                  id="tmdb-id-input"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  value={tmdbId}
                  onChange={(e) => {
                    setTmdbId(sanitizeIdInput(e.target.value));
                    if (formError) {
                      setFormError(null);
                    }
                  }}
                  placeholder="e.g. 550"
                  className="min-h-[44px] w-full rounded-xl border border-white/[0.14] bg-black/50 px-3.5 py-2.5 text-[14px] text-white placeholder:text-white/35 font-mono tabular-nums transition-colors duration-150 focus:border-white/45 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="title-input"
                  className="block text-[12px] font-medium text-white/65 mb-1.5"
                >
                  Title (optional)
                </label>
                <input
                  id="title-input"
                  type="text"
                  autoComplete="off"
                  maxLength={120}
                  value={displayTitle}
                  onChange={(e) => setDisplayTitle(e.target.value)}
                  placeholder="Display name"
                  className="min-h-[44px] w-full rounded-xl border border-white/[0.14] bg-black/50 px-3.5 py-2.5 text-[14px] text-white placeholder:text-white/35 transition-colors duration-150 focus:border-white/45 focus:outline-none"
                />
              </div>
            </div>

            {formError && (
              <p role="alert" className="text-[13px] text-white/85">
                {formError}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-white px-6 py-2.5 text-[14px] font-semibold text-black transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-white/90 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Open preview</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={handleCopyCustomUrl}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-white/[0.16] bg-white/[0.04] px-5 py-2.5 text-[14px] font-medium text-white/85 transition-[background-color,border-color] duration-150 hover:bg-white/[0.09] hover:border-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedUrl ? (
                  <>
                    <Check className="h-4 w-4 text-white" aria-hidden="true" />
                    <span>Link copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copy URL</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
