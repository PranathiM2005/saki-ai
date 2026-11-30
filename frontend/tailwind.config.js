/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        base: "#09090b",
        panel: "#0f172a",
        violet: {
          glow: "#8b5cf6",
        },
        cyanGlow: "#22d3ee",
        indigoGlow: "#6366f1",
      },
      boxShadow: {
        glow: "0 0 25px -5px rgba(139,92,246,0.45)",
        glowCyan: "0 0 25px -5px rgba(34,211,238,0.45)",
      },
      animation: {
        pulseSlow: "pulse 2.5s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
    },
  },
  plugins: [],
};
