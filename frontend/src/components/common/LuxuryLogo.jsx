import React from 'react';

export const LuxuryLogo = ({ size = 'normal', showTagline = false }) => {
  const titleClass =
    size === 'small'
      ? 'font-display text-xl tracking-[0.14em] font-medium text-[#292820]'
      : 'font-display text-2xl md:text-[1.75rem] tracking-[0.16em] font-medium text-[#292820]';

  return (
    <div className="flex flex-col leading-none select-none">
      <span className={`${titleClass} uppercase`}>ApnaMart</span>
      {showTagline && (
        <span className="text-[9px] uppercase tracking-[0.28em] text-[#777B65] mt-1">
          Curated Marketplace
        </span>
      )}
    </div>
  );
};
