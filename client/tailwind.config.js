/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        acid: {
          300: '#D9FF70',
          400: '#C2F542',
          500: '#AEE824',
          600: '#8CC60E',
        },
        obsidian: {
          950: '#070907',
          900: '#0B0E0B',
          850: '#101310',
          800: '#151915',
          700: '#1E241E',
        },
        primary: {
          50: '#f7fee7',
          100: '#ecfccb',
          500: '#C2F542',
          600: '#AEE824',
          700: '#84cc16',
          800: '#4d7c0f',
          900: '#365314',
        },
        navy: {
          800: '#151915',
          900: '#0B0E0B',
          950: '#070907',
        },
      },
      boxShadow: {
        'lime-glow': '0 0 24px rgba(194, 245, 66, 0.35)',
        'lime-soft': '0 0 40px rgba(194, 245, 66, 0.14)',
      },
    },
  },
  plugins: [],
};
