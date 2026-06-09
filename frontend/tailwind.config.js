/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        triage: {
          critical: '#ef4444', // Rojo
          urgent: '#f97316',   // Naranja
          stable: '#22c55e',   // Verde
          mild: '#3b82f6',     // Azul
          pending: '#6b7280',  // Gris
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
