/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Figtree", "ui-sans-serif", "system-ui", "-apple-system", "sans-serif"],
      },
      transitionDuration: { 250: "250ms" },
      keyframes: {
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        rise: {
          from: { opacity: "0", transform: "translateY(8px) scale(0.98)" },
          to: { opacity: "1", transform: "none" },
        },
        "slide-up": {
          from: { opacity: "0", transform: "translateY(16px)" },
          to: { opacity: "1", transform: "none" },
        },
        tick: {
          from: { opacity: "0.2", transform: "translateY(-6px)" },
          to: { opacity: "1", transform: "none" },
        },
      },
      animation: {
        "fade-in": "fade-in 300ms ease-out both",
        rise: "rise 400ms cubic-bezier(.2,.8,.2,1) both",
        "slide-up": "slide-up 400ms cubic-bezier(.2,.8,.2,1) both",
        tick: "tick 350ms cubic-bezier(.2,.8,.2,1) both",
      },
    },
  },
  plugins: [],
};
