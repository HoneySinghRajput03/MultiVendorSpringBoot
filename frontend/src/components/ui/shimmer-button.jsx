import React from "react";

export const ShimmerButton = React.forwardRef(
  (
    {
      shimmerColor = "#ffffff",
      shimmerSize = "0.06em",
      shimmerDuration = "3s",
      borderRadius = "100px",
      background = "#181617",
      className = "",
      children,
      onClick,
      disabled,
      type = "button",
      ...props
    },
    ref
  ) => {
    return (
      <button
        style={{
          "--spread": "90deg",
          "--shimmer-color": shimmerColor,
          "--radius": borderRadius,
          "--speed": shimmerDuration,
          "--cut": shimmerSize,
          "--bg": background,
        }}
        className={`group relative z-0 inline-flex cursor-pointer items-center justify-center overflow-hidden whitespace-nowrap px-8 py-3.5 text-white [background:var(--bg)] [border-radius:var(--radius)] transition-transform duration-300 hover:scale-[1.015] active:scale-[0.985] disabled:pointer-events-none disabled:opacity-50 shadow-md ${className}`}
        ref={ref}
        onClick={onClick}
        disabled={disabled}
        type={type}
        {...props}
      >
        {/* Magic UI Shimmer Spark Container (Clean light/white perimeter shimmer, NO purple/multicolor) */}
        {!disabled && (
          <div className="-z-30 blur-[0.5px] absolute inset-0 overflow-visible [container-type:size]">
            <div className="absolute inset-0 h-[100cqh] animate-shimmer-btn-slide [aspect-ratio:1] [border-radius:0] [mask:none]">
              <div className="animate-spin-around absolute -inset-full w-auto rotate-0 [background:conic-gradient(from_calc(270deg-(var(--spread)*0.5)),transparent_0,var(--shimmer-color)_var(--spread),transparent_var(--spread))] [translate:0_0]" />
            </div>
          </div>
        )}

        {/* Content Container (Stable, crisp, perfectly centered) */}
        <div className="relative z-10 flex items-center justify-center gap-2.5 font-medium text-white tracking-[0.18em] uppercase text-xs">
          {children}
        </div>

        {/* Solid Inner Base - Pure satin noir / dark cocoa, NO purple/magenta gradients */}
        <div
          className="absolute inset-[var(--cut)] -z-20 [background:var(--bg)] [border-radius:calc(var(--radius)-var(--cut))] shadow-[inset_0_-2px_6px_rgba(255,255,255,0.06)] transition-all duration-300 group-hover:brightness-110"
        />
      </button>
    );
  }
);

ShimmerButton.displayName = "ShimmerButton";
