import type { Config } from 'tailwindcss';

// Charte graphique du client (cahier des charges §3). Toujours utiliser ces
// noms dans les composants publics plutôt que des couleurs Tailwind brutes,
// pour pouvoir ajuster la charte à un seul endroit.
const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        // Vert foncé : couleur principale (boutons, liens actifs, accents).
        brand: {
          DEFAULT: '#243D35',
          light: '#3A5A4F',
          dark: '#182A24',
        },
        // Beige : couleur secondaire (fonds de sections, encarts).
        sand: {
          DEFAULT: '#E9E1D2',
          light: '#F2EDE3',
          dark: '#D6CAB4',
        },
        // Blanc cassé : fond général du site.
        ivory: '#FAF7F2',
        // Texte : presque noir teinté de vert, pour rester dans la charte.
        ink: {
          DEFAULT: '#1C2421',
          muted: '#56605B',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-playfair)', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
export default config;
