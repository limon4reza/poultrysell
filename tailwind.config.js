/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        farm: {
          leaf: "#146c43",
          leafLight: "#1f8f5b",
          wheat: "#f0b429",
          sky: "#2563eb",
          ink: "#1f2937",
        },
      },
      boxShadow: {
        soft: "0 14px 36px rgba(15, 23, 42, 0.09)",
      },
      animation: {
        "save-pop": "savePop 720ms ease-out",
        "shake-once": "shakeOnce 420ms ease-in-out",
      },
      keyframes: {
        savePop: {
          "0%": { transform: "scale(0.985)", boxShadow: "0 0 0 0 rgba(22, 163, 74, 0.42)" },
          "45%": { transform: "scale(1.01)", boxShadow: "0 0 0 12px rgba(22, 163, 74, 0.08)" },
          "100%": { transform: "scale(1)", boxShadow: "0 0 0 0 rgba(22, 163, 74, 0)" },
        },
        shakeOnce: {
          "0%, 100%": { transform: "translateX(0)" },
          "20%": { transform: "translateX(-4px)" },
          "40%": { transform: "translateX(4px)" },
          "60%": { transform: "translateX(-3px)" },
          "80%": { transform: "translateX(3px)" },
        },
      },
    },
  },
  plugins: [],
};
