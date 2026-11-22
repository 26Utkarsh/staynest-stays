interface BrandLogoProps {
  showWordmark?: boolean;
  className?: string;
  iconClassName?: string;
}

export function BrandLogo({ showWordmark = true, className = '', iconClassName = 'w-8 h-8' }: BrandLogoProps) {
  return (
    <div className={`group flex items-center gap-2 select-none ${className}`}>
      <svg
        viewBox="0 0 36 36"
        fill="none"
        className={`${iconClassName} shrink-0 transition-transform duration-700 ease-out group-hover:[transform:rotateY(360deg)]`}
        style={{ transformStyle: 'preserve-3d' }}
        aria-hidden="true"
      >
        <path
          d="M6 16.5L18 6.5L30 16.5V21C30 27.6274 24.6274 32 18 32C11.3726 32 6 27.6274 6 21V16.5Z"
          stroke="#FF385C"
          className="stroke-[#FF385C] dark:stroke-[#006EFE] transition-colors"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12.5 21.5C14 24 16 25 18 25C20 25 22 24 23.5 21.5"
          stroke="#FF385C"
          className="stroke-[#FF385C] dark:stroke-[#006EFE] transition-colors"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <circle
          cx="18"
          cy="16.5"
          r="2.2"
          fill="#FF385C"
          className="fill-[#FF385C] dark:fill-[#006EFE] transition-colors"
        />
      </svg>
      {showWordmark && (
        <span className="font-bold text-xl tracking-tight text-brand dark:text-[#006EFE] transition-colors">
          staynest
        </span>
      )}
    </div>
  );
}
