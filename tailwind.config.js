/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './index.html',
    './404.html',
    './login/**/*.html',
    './dashboard/**/*.html',
    './admin/**/*.html',
    './content/**/*.html',
    './saas/**/*.html',
    './privacy/**/*.html',
    './data-deletion/**/*.html',
    './games/*.html',
    './games/tong-er-adda/index.html',
    './assets/js/**/*.js',
    './scripts/cms-dev/backend.js',
  ],
  theme: {
    extend: {
      // Bangla letters stack above and below the line, so running text gets taller lines (about 1.65-1.7).
      fontSize: {
        sm: ['0.875rem', '1.45rem'],
        base: ['1rem', '1.7rem'],
        lg: ['1.125rem', '1.875rem'],
      },
      fontFamily: {
        // Agency homepage (dark theme)
        sans: ['"Hind Siliguri"', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', '"Anek Bangla"', '"Hind Siliguri"', 'sans-serif'],
        // Headings (h1-h3), in both languages.
        title: ['"Anek Bangla"', '"Hind Siliguri"', 'system-ui', 'sans-serif'],
        // Aliases kept for the software pages; same fonts as the homepage.
        head: ['"Space Grotesk"', '"Anek Bangla"', '"Hind Siliguri"', 'sans-serif'],
        bn: ['"Hind Siliguri"', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: { 950: '#060b18', 900: '#0a1224', 800: '#111b33', 700: '#1b2847' },
        brand: {
          50: '#ecfcff', 100: '#cff7fe', 200: '#a5effc', 300: '#67e3f9',
          400: '#22cdf0', 500: '#13b4d6', 600: '#0b8fb4', 700: '#0f7292',
        },
        // CMS (/admin, /content): follows the dark/light toggle. Values are in src/styles.css.
        cms: {
          bg: 'var(--cms-bg)', panel: 'var(--cms-panel)', raised: 'var(--cms-raised)', line: 'var(--cms-line)',
          text: 'var(--cms-text)', strong: 'var(--cms-strong)', muted: 'var(--cms-muted)', accent: 'var(--cms-accent)',
          ok: 'var(--cms-ok)', warn: 'var(--cms-warn)', bad: 'var(--cms-bad)', info: 'var(--cms-info)',
        },
      },
    },
  },
  plugins: [],
};
