type IconProps = { className?: string };

const svgBase = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true as const,
};

const TOOTH =
  "M8 3.5c-2.2 0-3.8 1.8-3.8 4.2 0 2.4.8 4.5 1.3 7.5.3 1.7.9 3.3 2 3.3 1 0 1.4-2.1 2-3.9.4-1.2 1-1.6 1.9-1.6h1.2c.9 0 1.5.4 1.9 1.6.6 1.8 1 3.9 2 3.9 1.1 0 1.7-1.6 2-3.3.5-3 1.3-5.1 1.3-7.5 0-2.4-1.6-4.2-3.8-4.2-1.4 0-2.3.8-3.4.8h-1.2c-1.1 0-2-.8-3.4-.8Z";

export function RootCanalIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg {...svgBase} className={className}>
      <path d={TOOTH} />
      <path d="M12 7.5v3.2" />
      <path d="M12 10.7l-2.6 5.2" />
      <path d="M12 10.7l2.6 5.2" />
    </svg>
  );
}

export function CosmeticIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg {...svgBase} className={className}>
      <path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3Z" />
      <path d="M19 15l.7 1.8L21.5 17.5l-1.8.7L19 20l-.7-1.8-1.8-.7 1.8-.7L19 15Z" />
    </svg>
  );
}

export function WhiteningIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg {...svgBase} className={className}>
      <path d="M8.5 5.5c-2 0-3.3 1.6-3.3 3.7 0 2.1.7 4 1.2 6.6.3 1.4.7 2.7 1.7 2.7.9 0 1.2-1.8 1.7-3.3.3-1 .9-1.3 1.6-1.3h1.2c.7 0 1.3.3 1.6 1.3.5 1.5.8 3.3 1.7 3.3 1 0 1.4-1.3 1.7-2.7.5-2.6 1.2-4.5 1.2-6.6 0-2.1-1.3-3.7-3.3-3.7-1.2 0-2 .7-3 .7h-1c-1 0-1.8-.7-3-.7Z" />
      <path d="M19.5 3v3M18 4.5h3" />
    </svg>
  );
}

export function ImplantIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg {...svgBase} className={className}>
      <path d="M7.5 3.5h9c1.2 0 2 1.2 1.7 2.5L17 9.5H7L5.8 6c-.3-1.3.5-2.5 1.7-2.5Z" />
      <path d="M9.5 9.5v2h5v-2" />
      <path d="M9 13.5h6M9.5 16.5h5M10.5 19.5h3" />
    </svg>
  );
}

export function BracesIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg {...svgBase} className={className}>
      <rect x="3.5" y="6.5" width="7" height="11" rx="2.5" />
      <rect x="13.5" y="6.5" width="7" height="11" rx="2.5" />
      <path d="M2 12h20" />
      <rect x="5.8" y="10.8" width="2.4" height="2.4" rx="0.4" fill="currentColor" stroke="none" />
      <rect x="15.8" y="10.8" width="2.4" height="2.4" rx="0.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function CleaningIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg {...svgBase} className={className}>
      <path d="M12 3.5S6.5 9.7 6.5 14a5.5 5.5 0 0 0 11 0C17.5 9.7 12 3.5 12 3.5Z" />
      <path d="M9.5 14.5a2.8 2.8 0 0 0 2.2 2.2" />
    </svg>
  );
}

export function CrownCapIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg {...svgBase} className={className}>
      <path d="M4.5 17.5h15l1-9.5-4.5 3.5L12 5.5l-4 6L3.5 8l1 9.5Z" />
      <path d="M5.5 20h13" />
    </svg>
  );
}

export function CheckupIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg {...svgBase} className={className}>
      <path d="M8 3.5c-2.2 0-3.8 1.8-3.8 4.2 0 2.4.8 4.5 1.3 7.5.3 1.7.9 3.3 2 3.3 1 0 1.4-2.1 2-3.9.4-1.2 1-1.6 1.9-1.6h1.2c.9 0 1.5.4 1.9 1.6.6 1.8 1 3.9 2 3.9 1.1 0 1.7-1.6 2-3.3.5-3 1.3-5.1 1.3-7.5 0-2.4-1.6-4.2-3.8-4.2-1.4 0-2.3.8-3.4.8h-1.2c-1.1 0-2-.8-3.4-.8Z" />
      <path d="M9.5 10l1.8 1.8 3.4-3.6" />
    </svg>
  );
}
