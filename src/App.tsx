import { useEffect, useMemo, useRef, useState } from 'react';
import { BrandMark } from './components/BrandMark';
import { BridgeCard } from './components/BridgeCard';
import { LandingView } from './components/LandingCard';
import { TestLinkModal } from './components/TestLinkModal';
import {
  buildBridgeUrl,
  parseDeepLinkParams,
  type MediaType,
} from './utils/deepLink';

const AMBIENT_BACKDROP_SRC = '/src/assets/images/oled_cinema_glow_1797649855169.jpg';

export default function App() {
  const [search, setSearch] = useState(() => window.location.search);
  const [backdropFailed, setBackdropFailed] = useState(false);
  const [testModalOpen, setTestModalOpen] = useState(false);
  const lastRedirectedUriRef = useRef<string | null>(null);

  const linkData = useMemo(() => parseDeepLinkParams(search), [search]);

  useEffect(() => {
    const handlePopState = () => {
      setSearch(window.location.search);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    document.title = linkData.title
      ? `${linkData.title} — AlamTola TV`
      : 'AlamTola TV';
  }, [linkData.title]);

  useEffect(() => {
    if (!linkData.isValid || !linkData.deepLinkUri) {
      return;
    }
    if (lastRedirectedUriRef.current === linkData.deepLinkUri) {
      return;
    }
    lastRedirectedUriRef.current = linkData.deepLinkUri;
    window.location.href = linkData.deepLinkUri;
  }, [linkData.isValid, linkData.deepLinkUri]);

  const handleOpenPreview = (type: MediaType, id: string, title: string) => {
    const nextUrl = new URL(
      buildBridgeUrl(window.location.origin, window.location.pathname, type, id, title)
    );
    window.history.pushState({}, '', nextUrl.toString());
    lastRedirectedUriRef.current = null;
    setSearch(nextUrl.search);
  };

  const handleShowLanding = () => {
    const cleanUrl = `${window.location.pathname}`;
    window.history.pushState({}, '', cleanUrl);
    lastRedirectedUriRef.current = null;
    setSearch('');
  };

  const isBridgeView = Boolean(
    linkData.isValid && linkData.id && linkData.deepLinkUri
  );

  return (
    <div className="relative min-h-dvh w-full overflow-x-clip bg-black text-white flex flex-col">
      {/* Pure OLED atmospheric radial backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 oled-radial-glow"
      >
        {!backdropFailed && (
          <img
            src={AMBIENT_BACKDROP_SRC}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setBackdropFailed(true)}
            className="h-full w-full object-cover opacity-45 select-none"
          />
        )}
        <div className="absolute inset-0 bg-[radial-gradient(50%_42%_at_50%_50%,rgba(255,255,255,0.06)_0%,rgba(0,0,0,0)_70%)]" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-transparent to-black/85" />
      </div>

      {/* Quiet minimal top bar on bridge view only */}
      <header className="relative z-10 w-full px-6 py-5 sm:px-10 sm:py-6 min-h-[72px] flex items-center">
        {isBridgeView && (
          <div className="mx-auto flex w-full max-w-[1200px] items-center justify-between">
            <a
              href={window.location.pathname}
              onClick={(event) => {
                event.preventDefault();
                handleShowLanding();
              }}
              className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              aria-label="AlamTola TV home"
            >
              <BrandMark size="compact" />
            </a>
          </div>
        )}
      </header>

      {/* Main focal viewport */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-5 py-6 sm:px-8 sm:py-10">
        {isBridgeView && linkData.id && linkData.deepLinkUri ? (
          <BridgeCard
            key={linkData.deepLinkUri}
            type={linkData.type}
            id={linkData.id}
            title={linkData.title}
            deepLinkUri={linkData.deepLinkUri}
          />
        ) : (
          <LandingView
            invalidIdProvided={linkData.hasIdParam && !linkData.isValid}
          />
        )}
      </main>

      {/* Subtle tucked bottom control */}
      <footer className="relative z-10 w-full px-6 py-6 sm:px-10 min-h-[72px] flex items-center justify-center">
        {!isBridgeView && (
          <button
            type="button"
            onClick={() => setTestModalOpen(true)}
            className="apple-pill-surface inline-flex min-h-[40px] items-center justify-center rounded-full px-4 py-1.5 text-[12.5px] font-medium text-[#8E8E93] transition-[color,border-color,background-color] duration-150 hover:text-white hover:border-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer whitespace-nowrap"
          >
            Test a Link
          </button>
        )}
      </footer>

      <TestLinkModal
        open={testModalOpen}
        onClose={() => setTestModalOpen(false)}
        onOpenPreview={handleOpenPreview}
      />
    </div>
  );
}
