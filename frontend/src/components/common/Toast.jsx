import React from 'react';
import { useCart } from '../../context/CartContext';

export const Toast = () => {
  const { toastMessage, clearToast } = useCart();

  if (!toastMessage) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[100] animate-fade-in-up">
      <div className="bg-primary text-primary-foreground px-6 py-3.5 rounded shadow-luxe flex items-center gap-3 border border-border/40 backdrop-blur-md">
        <span className="material-symbols-outlined text-gold text-[20px] icon-fill">
          check_circle
        </span>
        <span className="text-xs font-medium tracking-wide">{toastMessage}</span>
        <button
          onClick={clearToast}
          className="text-primary-foreground/60 hover:text-primary-foreground ml-2 transition-colors"
        >
          <span className="material-symbols-outlined text-[17px]">close</span>
        </button>
      </div>
    </div>
  );
};
