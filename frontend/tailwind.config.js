import formsPlugin from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ivory: "#F7F5F0",
        beige: "#E9E4DA",
        charcoal: "#292820",
        olive: "#777B65",
        taupe: "#A58B70",
        background: "#F7F5F0",
        foreground: "#292820",
        card: {
          DEFAULT: "#FFFFFF",
          foreground: "#292820",
        },
        popover: {
          DEFAULT: "#FFFFFF",
          foreground: "#292820",
        },
        primary: {
          DEFAULT: "#292820",
          foreground: "#FFFFFF",
        },
        secondary: {
          DEFAULT: "#E9E4DA",
          foreground: "#292820",
        },
        muted: {
          DEFAULT: "#E9E4DA",
          foreground: "#6B675B",
        },
        accent: {
          DEFAULT: "#A58B70",
          foreground: "#FFFFFF",
        },
        destructive: {
          DEFAULT: "#8F3A32",
          foreground: "#FFFFFF",
        },
        border: "#DDD6C8",
        input: "#D5CEC0",
        ring: "#777B65",
      },
      fontFamily: {
        sans: ["'Jost'", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["'Cormorant Garamond'", "Georgia", "serif"],
      },
      borderRadius: {
        none: "0px",
        sm: "2px",
        DEFAULT: "2px",
        md: "2px",
        lg: "2px",
      },
      spacing: {
        "section-gap": "88px",
      },
    },
  },
  plugins: [formsPlugin],
};
