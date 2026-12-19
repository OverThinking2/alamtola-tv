interface BrandMarkProps {
  compact?: boolean;
}

export function BrandMark({ compact = false }: BrandMarkProps) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <span
        aria-hidden="true"
        className={`inline-flex items-center justify-center rounded-[9px] bg-white/[0.1] border border-white/[0.14] text-white ${
          compact ? 'h-7 w-7' : 'h-8 w-8'
        }`}
      >
        <svg
          width={compact ? '13' : '15'}
          height={compact ? '13' : '15'}
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M4.5 3.1C4.5 2.46 5.21 2.08 5.75 2.42L12.78 6.82C13.29 7.14 13.29 7.88 12.78 8.2L5.75 12.6C5.21 12.94 4.5 12.56 4.5 11.92V3.1Z"
            fill="currentColor"
          />
        </svg>
      </span>
      <span
        className={`font-semibold tracking-[-0.025em] text-white ${
          compact ? 'text-[15px]' : 'text-[17px]'
        }`}
      >
        AlamTola TV
      </span>
    </span>
  );
}
