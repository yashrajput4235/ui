module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'gray': {
          '950': '#0a0e27',
          '900': '#111827',
          '800': '#1f2937',
          '700': '#374151',
          '600': '#4b5563',
          '500': '#6b7280',
          '400': '#9ca3af',
          '300': '#d1d5db',
          '200': '#e5e7eb',
          '100': '#f3f4f6',
        }
      },
      animation: {
        'pulse': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
}
