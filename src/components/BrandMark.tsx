interface BrandMarkProps {
  size?: number;
  className?: string;
}

export function BrandMark({ size = 34, className = '' }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <circle cx="60" cy="60" r="60" fill="#1C1C1B" />
      <text
        x="48"
        y="76"
        textAnchor="middle"
        fill="#F4F3EF"
        fontFamily="Cormorant Garamond, Georgia, serif"
        fontSize="66"
        fontWeight="500"
        letterSpacing="-2"
      >
        G
      </text>
      <text
        x="73"
        y="76"
        textAnchor="middle"
        fill="#F4F3EF"
        fontFamily="Cormorant Garamond, Georgia, serif"
        fontSize="56"
        fontWeight="400"
        letterSpacing="-4"
      >
        W
      </text>
      <rect x="8" y="51" width="104" height="17" fill="#1C1C1B" />
      <line x1="12" y1="59.5" x2="21" y2="59.5" stroke="#B8B6AF" strokeWidth="1.2" />
      <line x1="99" y1="59.5" x2="108" y2="59.5" stroke="#B8B6AF" strokeWidth="1.2" />
      <text
        x="60"
        y="62.5"
        textAnchor="middle"
        fill="#F4F3EF"
        fontFamily="Plus Jakarta Sans, sans-serif"
        fontSize="7.6"
        fontWeight="500"
        letterSpacing="1.6"
      >
        GLOBAL WEAR
      </text>
    </svg>
  );
}
