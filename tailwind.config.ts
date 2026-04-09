import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        sand:    { DEFAULT: '#F5EDD8', dark: '#E8D9BA' },
        terra:   { DEFAULT: '#C1603A', light: '#D97A52', dark: '#9B4428' },
        navy:    { DEFAULT: '#1A2E4A', mid: '#253D5E', light: '#3D5A80' },
        gold:    { DEFAULT: '#D4A537', light: '#E8BF62' },
      },
      fontFamily: {
        arabic: ['"Noto Sans Arabic"', 'serif'],
        display: ['Cinzel', 'serif'],
        body:   ['Lato', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
export default config
