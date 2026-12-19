import { useEffect, useMemo, useRef, useState } from 'react';
import { BrandMark } from './components/BrandMark';
import { BridgeCard } from './components/BridgeCard';
import { LandingCard } from './components/LandingCard';
import {
  buildBridgeUrl,
  parseDeepLinkParams,
  type MediaType,
} from './utils/deepLink';

const AMBIENT_BACKDROP_SRC = '/src/assets/images/oled_cinema_glow_1797649855169.jpg';

export default function App() {
  const [search, setSearch] = useState(() => window.location.search);
  const [backdropFailed, setBackdropFailed] = useState(false);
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

  return (
    <div className="relative min-h-dvh w-full overflow-x-clip bg-black text-white flex flex-col">
      {/* Pure OLED atmospheric backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 oled-fallback-glow"
      >
        {!backdropFailed && (
          <img
            src={AMBIENT_BACKDROP_SRC}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setBackdropFailed(true)}
            className="h-full w-full object-cover opacity-85 select-none"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-transparent to-black/80" />
      </div>

      {/* Quiet minimal header */}
      <header className="relative z-10 w-full px-6 py-5 sm:px-10 sm:py-6">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between">
          <a
            href={window.location.pathname}
            onClick={(event) => {
              event.preventDefault();
              handleShowLanding();
            }}
            className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            aria-label="AlamTola TV home"
          >
            <BrandMark />
          </a>
        </div>
      </header>

      {/* Main focal viewport */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-5 py-8 sm:px-8 sm:py-12">
        {linkData.isValid && linkData.id && linkData.deepLinkUri ? (
          <BridgeCard
            key={linkData.deepLinkUri}
            type={linkData.type}
            id={linkData.id}
            title={linkData.title}
            deepLinkUri={linkData.deepLinkUri}
            onShowLanding={handleShowLanding}
          />
        ) : (
          <LandingCard
            invalidIdProvided={linkData.hasIdParam && !linkData.isValid}
            onOpenPreview={handleOpenPreview}
          />
        )}
      </main>

      {/* Quiet minimal footer */}
      <footer className="relative z-10 w-full px-6 py-6 sm:px-10">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 text-[12px] text-white/48">
          <span>AlamTola TV</span>
          <span className="font-mono">alamtolatv://</span>
        </div>
      </footer>
    </div>
  );
}
