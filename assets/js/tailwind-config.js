tailwind.config = {
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Poppins', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        /* Paleta Principal do Manual da Marca KIT */
        brand: {
          50: '#fdf1ef',
          100: '#fbe1dc',
          200: '#f6c0b6',
          300: '#ef9384',
          400: '#e35f49',
          500: '#d42d16',
          600: '#cc1505',
          700: '#a71104',
          800: '#7e0d03',
          900: '#560902',
        },
        ink: '#100e0e',
        paper: '#f4f1f1',
        'accent-teal': '#06c2cc',
        'accent-yellow': '#f2c94c',
      },
      boxShadow: {
        soft: '0 1px 2px 0 rgba(15, 23, 42, 0.04), 0 1px 3px 0 rgba(15, 23, 42, 0.06)',
        card: '0 1px 3px 0 rgba(15, 23, 42, 0.06), 0 4px 12px -2px rgba(15, 23, 42, 0.06)',
        pop: '0 12px 32px -8px rgba(15, 23, 42, 0.18)',
      },
      borderRadius: {
        xl2: '1rem',
      },
      keyframes: {
        'fade-in': { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        'scale-in': { '0%': { opacity: 0, transform: 'scale(0.96)' }, '100%': { opacity: 1, transform: 'scale(1)' } },
        'toast-in': { '0%': { opacity: 0, transform: 'translateY(-8px) translateX(8px)' }, '100%': { opacity: 1, transform: 'translateY(0) translateX(0)' } },
      },
      animation: {
        'fade-in': 'fade-in .18s ease-out',
        'scale-in': 'scale-in .18s cubic-bezier(0.16, 1, 0.3, 1)',
        'toast-in': 'toast-in .25s cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
}
