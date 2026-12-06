module.exports = {
  important: true,
  content: ['./src/**/*.{js,jsx,ts,tsx}', '*.html'],
  theme: {
    extend: {
      screens: {
        xs: '476px',
      },
      colors: {
        white: '#fff',
        primary: {
          DEFAULT: '#0d8c60',
          light: '#46a784',
          lighter: '#bfe3d67d',
          dark: '#0c7853',
          darker: '',
        },
        red: {
          DEFAULT: 500,
        },
      },
    },
    fontFamily: {
      sans: ['ui-sans-serif', 'system-ui'],
      serifAR: ['Cairo'],
      serifEN: ['Roboto'],
      mono: ['ui-monospace', 'SFMono-Regular'],
      display: ['Oswald'],
      body: ['Almarai'],
    },
  },
  variants: {
    extend: {
      
    },
    margin: ['responsive', 'direction'],
    padding: ['responsive', 'direction'],
    inset: ['responsive', 'direction'],
    translate: ['responsive', 'direction'],
    display: ['responsive', 'direction'],
    textAlign: ['responsive', 'direction'],
    flexDirection: ['responsive', 'direction'],
  },
  plugins: [require('tailwindcss-dir')(), require('tailwind-scrollbar-hide')],
}
