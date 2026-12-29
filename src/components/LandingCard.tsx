import { BrandMark } from './BrandMark';

interface LandingViewProps {
  invalidIdProvided: boolean;
}

export function LandingView({ invalidIdProvided }: LandingViewProps) {
  return (
    <section
      aria-label="AlamTola TV"
      className="animate-cinematic-enter flex flex-col items-center text-center px-4"
    >
      <BrandMark size="hero" />

      <p className="mt-4 text-balance text-[clamp(1rem,2.4vw,1.2rem)] font-normal tracking-[-0.01em] text-[#8E8E93] max-w-[34ch]">
        Watch movies &amp; series seamlessly.
      </p>

      {invalidIdProvided && (
        <p
          role="alert"
          className="apple-pill-surface mt-7 rounded-full px-4 py-2 text-[12.5px] text-white/80"
        >
          This link is missing a valid TMDB ID.
        </p>
      )}
    </section>
  );
}
