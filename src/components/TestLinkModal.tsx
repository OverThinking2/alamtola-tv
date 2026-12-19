import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Check, Copy, X } from 'lucide-react';
import {
  buildBridgeUrl,
  sanitizeIdInput,
  type MediaType,
} from '../utils/deepLink';

interface TestLinkModalProps {
  open: boolean;
  onClose: () => void;
  onOpenPreview: (type: MediaType, id: string, title: string) => void;
}

export function TestLinkModal({
  open,
  onClose,
  onOpenPreview,
}: TestLinkModalProps) {
  const [mediaType, setMediaType] = useState<MediaType>('movie');
  const [tmdbId, setTmdbId] = useState('');
  const [displayTitle, setDisplayTitle] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const idInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    const timer = window.setTimeout(() => {
      idInputRef.current?.focus();
    }, 60);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!copiedUrl) {
      return;
    }
    const timer = window.setTimeout(() => setCopiedUrl(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copiedUrl]);

  if (!open) {
    return null;
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!tmdbId) {
      setFormError('Enter a numeric TMDB ID.');
      return;
    }
    setFormError(null);
    onClose();
    onOpenPreview(mediaType, tmdbId, displayTitle.trim());
  };

  const handleCopyUrl = async () => {
    if (!tmdbId) {
      setFormError('Enter a numeric TMDB ID to copy a link.');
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
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="test-link-modal-title"
      className="animate-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xl px-5 py-6"
      onClick={onClose}
    >
      <div
        className="apple-glass-card animate-modal-sheet relative w-full max-w-[400px] rounded-[28px] p-6 sm:p-7"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4">
          <h2
            id="test-link-modal-title"
            className="text-[18px] font-semibold tracking-[-0.02em] text-white"
          >
            Test a Link
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#1C1C1E] border border-white/10 text-[#8E8E93] transition-colors duration-150 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <div className="flex items-center gap-1 rounded-full bg-[#1C1C1E] border border-white/10 p-1">
            <button
              type="button"
              onClick={() => setMediaType('movie')}
              className={`min-h-[38px] flex-1 rounded-full px-3 py-1.5 text-[13px] font-medium transition-[background-color,color] duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white ${
                mediaType === 'movie'
                  ? 'bg-white text-black'
                  : 'text-[#8E8E93] hover:text-white'
              }`}
            >
              Movie
            </button>
            <button
              type="button"
              onClick={() => setMediaType('tv')}
              className={`min-h-[38px] flex-1 rounded-full px-3 py-1.5 text-[13px] font-medium transition-[background-color,color] duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white ${
                mediaType === 'tv'
                  ? 'bg-white text-black'
                  : 'text-[#8E8E93] hover:text-white'
              }`}
            >
              TV Series
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <label
                htmlFor="modal-tmdb-id"
                className="block text-[12px] font-medium text-[#8E8E93] mb-1.5 pl-1"
              >
                TMDB ID
              </label>
              <input
                ref={idInputRef}
                id="modal-tmdb-id"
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
                className="min-h-[46px] w-full rounded-2xl border border-white/10 bg-[#1C1C1E]/90 px-4 py-2.5 text-[15px] text-white placeholder:text-[#8E8E93]/60 font-mono tabular-nums transition-colors duration-150 focus:border-white/35 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="modal-title"
                className="block text-[12px] font-medium text-[#8E8E93] mb-1.5 pl-1"
              >
                Title (optional)
              </label>
              <input
                id="modal-title"
                type="text"
                autoComplete="off"
                maxLength={120}
                value={displayTitle}
                onChange={(e) => setDisplayTitle(e.target.value)}
                placeholder="Display name"
                className="min-h-[46px] w-full rounded-2xl border border-white/10 bg-[#1C1C1E]/90 px-4 py-2.5 text-[15px] text-white placeholder:text-[#8E8E93]/60 transition-colors duration-150 focus:border-white/35 focus:outline-none"
              />
            </div>
          </div>

          {formError && (
            <p role="alert" className="text-[13px] text-white/90 pl-1">
              {formError}
            </p>
          )}

          <div className="flex flex-col gap-2.5 pt-2">
            <button
              type="submit"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-[14px] font-semibold text-black transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-white/90 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap cursor-pointer"
            >
              <span>Open Preview</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleCopyUrl}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-1.5 rounded-full bg-[#1C1C1E] border border-white/10 px-5 py-2.5 text-[14px] font-medium text-white/85 transition-colors duration-150 hover:text-white hover:border-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap cursor-pointer"
            >
              {copiedUrl ? (
                <>
                  <Check className="h-4 w-4 text-white" aria-hidden="true" />
                  <span>Link Copied</span>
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
      </div>
    </div>
  );
}
