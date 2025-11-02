import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        'poppins': ['var(--font-poppins)', 'sans-serif'],
        'comic': ['var(--font-comic-neue)', 'cursive'],
      },
      colors: {
        'comic-purple': {
          50: '#F3E8FF',
          100: '#E9D5FF',
          200: '#D8B4FE',
          300: '#C084FC',
          400: '#A855F7',
          500: '#9333EA',
          600: '#7C3AED',
          700: '#6D28D9',
          800: '#5B21B6',
          900: '#4C1D95',
        },
      },
      boxShadow: {
        'comic': '2px 2px 0px 0px rgba(0,0,0,0.1)',
        'comic-lg': '3px 3px 0px 0px rgba(0,0,0,0.1)',
        'comic-xl': '4px 4px 0px 0px rgba(0,0,0,0.1)',
        'comic-2xl': '5px 5px 0px 0px rgba(0,0,0,0.1)',
      },
    },
  },
  plugins: [],
};

export default config;