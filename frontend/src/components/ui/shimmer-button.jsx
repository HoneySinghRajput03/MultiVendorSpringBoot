import React from "react";

/**
 * Editorial Primary Button (preserves ShimmerButton export name for backwards compatibility).
 * Flat charcoal surface, zero gradients, zero spinning borders, crisp 0px editorial geometry.
 */
export const ShimmerButton = React.forwardRef(
  ({ className = "", children, onClick, disabled, type = "button", ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        onClick={onClick}
        disabled={disabled}
        className={`inline-flex items-center justify-center gap-2.5 bg-[#292820] text-white px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.18em] border border-[#292820] rounded-none transition-colors duration-200 hover:bg-[#3F3D32] hover:border-[#3F3D32] disabled:opacity-45 disabled:cursor-not-allowed ${className}`}
        {...props}
      >
        {children}
      </button>
    );
  }
);

ShimmerButton.displayName = "ShimmerButton";
