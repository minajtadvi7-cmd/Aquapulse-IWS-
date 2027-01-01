export function Logo({ dark = true, compact = false }: { dark?: boolean; compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 shrink-0">
      <svg
        width={compact ? 30 : 34}
        height={compact ? 30 : 34}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect width="36" height="36" rx="9" fill={dark ? '#0f2744' : '#0b1628'} stroke="#14b8a6" strokeOpacity="0.45" strokeWidth="1.2" />
        {/* Dual pipeline horizontal bars */}
        <path d="M4 22.5H12.5" stroke="#38bdf8" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M23.5 22.5H32" stroke="#14b8a6" strokeWidth="2.2" strokeLinecap="round" />
        {/* Water drop */}
        <path
          d="M18 7.5C18 7.5 11.2 15.6 11.2 20.6C11.2 24.3555 14.2445 27.4 18 27.4C21.7555 27.4 24.8 24.3555 24.8 20.6C24.8 15.6 18 7.5 18 7.5Z"
          fill="url(#aqpDrop)"
        />
        {/* Pulse wave line inside drop */}
        <path
          d="M13.6 21.2H15.6L16.9 18.2L18.8 23.6L20.1 20.6H22.4"
          stroke="#062032"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <defs>
          <linearGradient id="aqpDrop" x1="18" y1="7.5" x2="18" y2="27.4" gradientUnits="userSpaceOnUse">
            <stop stopColor="#22d3ee" />
            <stop offset="1" stopColor="#14b8a6" />
          </linearGradient>
        </defs>
      </svg>
      {!compact && (
        <span className={`font-display text-[17px] font-bold tracking-tight whitespace-nowrap ${dark ? 'text-white' : 'text-slate-900'}`}>
          AquaPulse <span className="text-teal-400">IWS</span>
        </span>
      )}
    </div>
  );
}
