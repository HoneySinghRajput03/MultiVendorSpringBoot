import React from 'react';
import { useCart } from '../../context/CartContext';

export const Toast = () => {
  const { toastMessage } = useCart();

  if (!toastMessage) return null;

  return (
    <div
      role="status"
      className="fixed bottom-6 right-6 z-50 bg-[#292820] text-[#F7F5F0] border border-[#292820] px-5 py-3.5 text-xs tracking-[0.06em] max-w-sm flex items-center gap-3"
    >
      <span className="w-1.5 h-1.5 bg-[#A58B70] flex-shrink-0" />
      <span>{toastMessage}</span>
    </div>
  );
};
