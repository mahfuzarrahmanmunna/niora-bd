export function Crown({ className = "" }) {
  return (
    <svg viewBox="0 0 64 40" aria-hidden className={className}>
      <defs>
        <linearGradient id="crown-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6e3b4" />
          <stop offset="0.5" stopColor="#d3a558" />
          <stop offset="1" stopColor="#f0d596" />
        </linearGradient>
      </defs>
      <g fill="url(#crown-gold)">
        <path d="M10 31 5 13l12 8 5.5-14L32 19 41.500 7 47 21l12-8-5 18z" />
        <path d="M10 34h44v3.500H10z" />
        <circle cx="4.500" cy="10" r="2.800" />
        <circle cx="22" cy="4" r="2.800" />
        <circle cx="42" cy="4" r="2.800" />
        <circle cx="59.500" cy="10" r="2.800" />
      </g>
    </svg>
  );
}

export default function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <Crown className="h-6 w-auto flex-shrink-0" />
      <span className="whitespace-nowrap font-[family-name:var(--font-marcellus)] text-xl text-white sm:text-2xl">
        MR Imperial
      </span>
    </span>
  );
}
