
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'lime-pale': '#E0F8C7',
        'lime-soft': '#B7D894',
        'slate-mid': '#36415A',
        'ink-dark': '#202734',
      }
    },
  },
  plugins: [],
}