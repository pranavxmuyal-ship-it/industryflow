/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // ── PRIMARY ──────────────────────────────────
        navy:           '#1B2B4B',
        'navy-light':   '#253C67',
        'navy-dark':    '#111C33',

        // ── ACCENT ───────────────────────────────────
        gold:           '#E8A020',
        'gold-light':   '#FDD08A',
        'gold-dark':    '#B87A10',
        // Keep 'amber-brand' as alias so existing classes still work
        'amber-brand':  '#E8A020',

        // ── SECONDARY ────────────────────────────────
        steel:          '#3B6CB7',
        'steel-light':  '#5A85C8',
        'steel-dark':   '#2A4F8A',

        // ── ALERT ────────────────────────────────────
        coral:          '#E85D3A',
        'coral-light':  '#F0876A',
        'coral-dark':   '#C04020',

        // ── LEGACY ALIASES (keeps old class names working) ──
        sage:           '#B8C8E8',
        'purple-brand': '#1B2B4B',
        'purple-dark':  '#111C33',
        'green-luxe':   '#1B2B4B',
        lavender:       '#FDD08A',

        // ── NEUTRALS ─────────────────────────────────
        background:        '#F4F6FA',
        'soft-grey':       '#E2E7F0',
        'primary-text':    '#1A1F2E',
        'secondary-text':  '#5A6478',
      },
      fontFamily: {
        sans:    ['Inter', 'system-ui', 'sans-serif'],
        heading: ['Manrope', 'system-ui', 'sans-serif'],
        display: ['Playfair Display', 'Georgia', 'serif'],
      },
      animation: {
        'float':      'float 6s ease-in-out infinite',
        'pulse-soft': 'pulse-soft 2s ease-in-out infinite',
        'gradient':   'gradient 8s ease infinite',
        'counter':    'counter 1s ease-out',
        'slide-in':   'slideIn 0.3s ease-out',
        'fade-up':    'fadeUp 0.5s ease-out',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-10px)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0.7' },
        },
        gradient: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%':      { backgroundPosition: '100% 50%' },
        },
        slideIn: {
          '0%':   { transform: 'translateX(100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)',    opacity: '1' },
        },
        fadeUp: {
          '0%':   { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)',    opacity: '1' },
        },
      },
      backdropBlur: { xs: '2px' },
      boxShadow: {
        'card':      '0 1px 3px rgba(0,0,0,0.05), 0 4px 16px rgba(0,0,0,0.04)',
        'card-hover':'0 4px 24px rgba(0,0,0,0.10), 0 1px 4px rgba(0,0,0,0.05)',
        'purple':    '0 4px 24px rgba(27,43,75,0.30)',
        'green':     '0 4px 24px rgba(27,43,75,0.20)',
        'amber':     '0 4px 24px rgba(232,160,32,0.30)',
      },
    },
  },
  plugins: [],
}
