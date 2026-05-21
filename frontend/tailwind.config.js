/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Outfit", "Inter", "sans-serif"],
      },
      colors: {
        radiology: {
          darkest: "#0b0f19", // Deep space PACS black
          dark: "#111827",    // Deep gray container
          panel: "#1f2937",   // Card backgrounds
          border: "#374151",  // Subtle slate borders
          cyan: "#00f0ff",    // Neon cyan glow
          rose: "#ff007f",    // Neon rose tumor boundary
          emerald: "#10b981"  // Healthy emerald
        }
      },
      boxShadow: {
        'neon-cyan': '0 0 15px rgba(0, 240, 255, 0.4)',
        'neon-rose': '0 0 15px rgba(255, 0, 127, 0.4)',
        'neon-emerald': '0 0 15px rgba(16, 185, 129, 0.4)',
      }
    },
  },
  plugins: [],
}
