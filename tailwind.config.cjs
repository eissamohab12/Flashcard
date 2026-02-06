module.exports = {
  content: [
    './index.html',
    './src/**/*.{ts,tsx,js,jsx}'
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        neon: {
          50: '#e6fff8',
          100: '#bffbf0',
          200: '#80f7e1',
          500: '#00ffd1'
        }
      }
    }
  },
  plugins: [],
}
