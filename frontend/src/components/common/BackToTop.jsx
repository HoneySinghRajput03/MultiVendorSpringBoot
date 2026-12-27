import React, { useState, useEffect } from 'react';

export const BackToTop = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 450);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
      className="fixed bottom-6 left-6 z-40 w-10 h-10 bg-[#FFFFFF] border border-[#DDD6C8] text-[#292820] flex items-center justify-center hover:border-[#292820] transition-colors"
    >
      <span className="material-symbols-outlined text-[18px]">north</span>
    </button>
  );
};
