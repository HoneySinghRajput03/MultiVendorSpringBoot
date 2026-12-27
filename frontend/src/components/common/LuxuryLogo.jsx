import React from 'react';

export const LuxuryLogo = ({ size = 'normal', showTagline = false }) => {
  const isLarge = size === 'large';
  const isSmall = size === 'small';

  return (
    <div className="flex items-center gap-2.5 select-none group">
      {/* Haute Couture ApnaMart Emblem - Crisp & Clear Visibility */}
      <div className={`relative flex items-center justify-center rounded-full border-2 border-[#C5A880] dark:border-[#D4B996] bg-[#FAF8F5] dark:bg-[#1A1819] shadow-sm transition-transform duration-300 group-hover:scale-105 ${
        isLarge ? 'w-12 h-12' : isSmall ? 'w-8 h-8' : 'w-10 h-10'
      }`}>
        <svg
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={isLarge ? 'w-7 h-7' : isSmall ? 'w-4.5 h-4.5' : 'w-6 h-6'}
        >
          {/* Diamond Outer Frame */}
          <path
            d="M24 4L44 24L24 44L4 24L24 4Z"
            stroke="currentColor"
            strokeWidth="1.8"
            className="text-[#C5A880] dark:text-[#D4B996]"
          />
          {/* Interlocking AM Monogram - Sharp & Highly Visible */}
          <path
            d="M16 32L24 14L32 32M19 26H29"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-[#1E1B1C] dark:text-[#F8F6F0]"
          />
          {/* Center Accent Gem */}
          <circle cx="24" cy="20" r="1.8" className="fill-[#C5A880] dark:fill-[#D4B996]" />
        </svg>
      </div>

      {/* ApnaMart Unified Typography - ZERO Space between Apna & Mart, Pure Gold Accent (No Purple) */}
      <div className="flex flex-col">
        <div className="flex items-baseline">
          <span className={`font-display tracking-tight font-bold text-[#1E1B1C] dark:text-[#F8F6F0] ${
            isLarge ? 'text-3xl' : isSmall ? 'text-xl' : 'text-2xl'
          }`}>
            Apna
          </span>
          <span className={`font-display italic font-semibold text-[#C5A880] dark:text-[#D4B996] ${
            isLarge ? 'text-3xl' : isSmall ? 'text-xl' : 'text-2xl'
          }`}>
            Mart
          </span>
        </div>
        {showTagline && (
          <span className="eyebrow text-muted-foreground dark:text-[#9E9895] tracking-[0.28em] text-[0.58rem] -mt-1 font-medium">
            PREMIUM RETAIL ATELIER
          </span>
        )}
      </div>
    </div>
  );
};
