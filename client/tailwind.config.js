/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#070a12",
        panel: "#101727",
        accent: "#20d9ff",
        coral: "#ff6c8a",
        lime: "#b6ff7a"
      },
      fontFamily: {
        display: ["Orbitron", "sans-serif"],
        body: ["Manrope", "sans-serif"]
      },
      boxShadow: {
        glow: "0 0 20px rgba(32, 217, 255, 0.35)",
        coral: "0 0 25px rgba(255, 108, 138, 0.35)"
      },
      keyframes: {
        pulseGlow: {
          "0%, 100%": { opacity: "0.5", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.06)" }
        }
      },
      animation: {
        pulseGlow: "pulseGlow 2.2s ease-in-out infinite"
      }
    }
  },
  plugins: []
};
