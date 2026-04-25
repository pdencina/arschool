import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        display: ['Syne', 'sans-serif'],
      },
      colors: {
        'ar-navy': '#0A1628',
        'ar-blue': '#1B3A6B',
        'ar-accent': '#3B82F6',
        'ar-gold': '#F59E0B',
        'ar-green': '#10B981',
        'ar-light': '#F8FAFF',
      },
    },
  },
  plugins: [],
}

export default config
