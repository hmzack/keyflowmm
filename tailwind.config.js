/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Noto Sans Myanmar', 'Padauk', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        myanmar: ['Noto Sans Myanmar', 'Padauk', 'Myanmar Text', 'sans-serif'],
      },
      colors: {
        slate: {
          950: '#020617',
          900: '#0f172a',
        },
      },
    },
  },
  plugins: [],
};
