interface BrandMarkProps {
  size?: 'compact' | 'hero';
}

export function BrandMark({ size = 'compact' }: BrandMarkProps) {
  if (size === 'hero') {
    return (
      <div className="flex flex-col items-center gap-6 select-none">
        <span
          aria-hidden="true"
          className="brand-mark-glow inline-flex h-[76px] w-[76px] sm:h-[84px] sm:w-[84px] items-center justify-center rounded-[22px] bg-[#1C1C1E] border border-white/15 text-white"
        >
          <svg
            width="30"
            height="30"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="translate-x-[1px]"
          >
            <path
              d="M4.5 2.95C4.5 2.31 5.21 1.93 5.75 2.27L12.95 6.82C13.46 7.14 13.46 7.88 12.95 8.2L5.75 12.75C5.21 13.09 4.5 12.71 4.5 12.07V2.95Z"
              fill="currentColor"
            />
          </svg>
        </span>

        <h1 className="wordmark-glow text-balance text-[clamp(2.25rem,6vw,3.5rem)] font-bold tracking-[-0.035em] leading-[1.06] text-white">
          AlamTola TV
        </h1>
      </div>
    );
  }

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <span
        aria-hidden="true"
        className="inline-flex h-7 w-7 items-center justify-center rounded-[8px] bg-[#1C1C1E] border border-white/12 text-white"
      >
        <svg
          width="12"
          height="12"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="translate-x-[0.5px]"
        >
          <path
            d="M4.5 3.1C4.5 2.46 5.21 2.08 5.75 2.42L12.78 6.82C13.29 7.14 13.29 7.88 12.78 8.2L5.75 12.6C5.21 12.94 4.5 12.56 4.5 11.92V3.1Z"
            fill="currentColor"
          />
        </svg>
      </span>
      <span className="text-[15px] font-semibold tracking-[-0.025em] text-white">
        AlamTola TV
      </span>
    </span>
  );
}
