/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // Warm design system colors
        sand: {
          50: '#fdfcf9',
          100: '#faf7f2',
          200: '#f5eee6',
          300: '#eee2d3',
          400: '#e4d1bc',
          500: '#d4b894',
          600: '#c19a6b',
          700: '#a67c4a',
          800: '#8a653f',
          900: '#735437',
        },
        rose: {
          50: '#fff1f2',
          100: '#ffe4e6',
          200: '#fecdd3',
          300: '#fda4af',
          400: '#fb7185',
          500: '#f43f5e',
          600: '#e11d48',
          700: '#be123c',
          800: '#9f1239',
          900: '#881337',
        },
        warm: {
          gray: '#f8f7f4',
          cream: '#fefcf8',
          beige: '#f5f1eb',
        },
        // High contrast colors for accessibility
        a11y: {
          blue: '#0066cc',
          green: '#008000',
          red: '#cc0000',
          yellow: '#cc6600',
          purple: '#660099',
        }
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
      },
      fontSize: {
        'xs': ['0.75rem', { lineHeight: '1rem' }],
        'sm': ['0.875rem', { lineHeight: '1.25rem' }],
        'base': ['1rem', { lineHeight: '1.5rem' }],
        'lg': ['1.125rem', { lineHeight: '1.75rem' }],
        'xl': ['1.25rem', { lineHeight: '1.75rem' }],
        '2xl': ['1.5rem', { lineHeight: '2rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
        '4xl': ['2.25rem', { lineHeight: '2.5rem' }],
        '5xl': ['3rem', { lineHeight: '1' }],
        '6xl': ['3.75rem', { lineHeight: '1' }],
      },
      keyframes: {
        "accordion-down": {
          from: { height: 0 },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: 0 },
        },
        "fade-in": {
          "0%": { opacity: 0 },
          "100%": { opacity: 1 },
        },
        "slide-up": {
          "0%": { transform: "translateY(10px)", opacity: 0 },
          "100%": { transform: "translateY(0)", opacity: 1 },
        },
        "slide-down": {
          "0%": { transform: "translateY(-10px)", opacity: 0 },
          "100%": { transform: "translateY(0)", opacity: 1 },
        },
        "scale-in": {
          "0%": { transform: "scale(0.95)", opacity: 0 },
          "100%": { transform: "scale(1)", opacity: 1 },
        },
        "focus-ring": {
          "0%": { boxShadow: "0 0 0 0 rgba(59, 130, 246, 0.5)" },
          "100%": { boxShadow: "0 0 0 4px rgba(59, 130, 246, 0)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in": "fade-in 0.3s ease-out",
        "slide-up": "slide-up 0.3s ease-out",
        "slide-down": "slide-down 0.3s ease-out",
        "scale-in": "scale-in 0.2s ease-out",
        "focus-ring": "focus-ring 0.2s ease-out",
      },
      boxShadow: {
        'soft': '0 2px 8px rgba(0, 0, 0, 0.04)',
        'medium': '0 4px 16px rgba(0, 0, 0, 0.08)',
        'warm': '0 8px 32px rgba(244, 63, 94, 0.12)',
        'focus': '0 0 0 3px rgba(59, 130, 246, 0.5)',
        'focus-red': '0 0 0 3px rgba(239, 68, 68, 0.5)',
        'focus-green': '0 0 0 3px rgba(34, 197, 94, 0.5)',
      },
      // Accessibility improvements
      minHeight: {
        'touch': '44px', // Minimum touch target size
      },
      minWidth: {
        'touch': '44px',
      },
      // Reduced motion support
      transitionProperty: {
        'motion-safe': 'all',
        'motion-reduce': 'none',
      },
      animation: {
        'motion-safe': {
          "accordion-down": "accordion-down 0.2s ease-out",
          "accordion-up": "accordion-up 0.2s ease-out",
          "fade-in": "fade-in 0.3s ease-out",
          "slide-up": "slide-up 0.3s ease-out",
          "slide-down": "slide-down 0.3s ease-out",
          "scale-in": "scale-in 0.2s ease-out",
          "focus-ring": "focus-ring 0.2s ease-out",
        },
        'motion-reduce': {
          "accordion-down": "none",
          "accordion-up": "none",
          "fade-in": "none",
          "slide-up": "none",
          "slide-down": "none",
          "scale-in": "none",
          "focus-ring": "none",
        },
      },
    },
  },
  plugins: [
    require("tailwindcss-animate"),
    // Custom accessibility plugin
    function({ addUtilities, theme }) {
      const newUtilities = {
        '.focus-visible': {
          outline: '2px solid transparent',
          outlineOffset: '2px',
          boxShadow: theme('boxShadow.focus'),
        },
        '.sr-only': {
          position: 'absolute',
          width: '1px',
          height: '1px',
          padding: '0',
          margin: '-1px',
          overflow: 'hidden',
          clip: 'rect(0, 0, 0, 0)',
          whiteSpace: 'nowrap',
          border: '0',
        },
        '.touch-target': {
          minHeight: theme('minHeight.touch'),
          minWidth: theme('minWidth.touch'),
        },
        '.high-contrast': {
          '--tw-text-opacity': '1',
          color: 'rgb(0 0 0 / var(--tw-text-opacity))',
        },
        '.high-contrast-bg': {
          '--tw-bg-opacity': '1',
          backgroundColor: 'rgb(255 255 255 / var(--tw-bg-opacity))',
        },
      }
      addUtilities(newUtilities)
    }
  ],
} 