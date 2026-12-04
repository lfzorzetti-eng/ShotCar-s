/** Ícones de traço da barra de abas e do voltar. Decorativos: o texto ao lado dá o nome. */
const traco = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export const IconeCamera = () => (
  <svg viewBox="0 0 24 24" strokeWidth="1.8" {...traco} aria-hidden="true">
    <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
    <circle cx="12" cy="13" r="3.5" />
  </svg>
);

export const IconeAlbuns = () => (
  <svg viewBox="0 0 24 24" strokeWidth="1.8" {...traco} aria-hidden="true">
    <rect x="4" y="4" width="7" height="7" rx="2" />
    <rect x="13" y="4" width="7" height="7" rx="2" />
    <rect x="4" y="13" width="7" height="7" rx="2" />
    <rect x="13" y="13" width="7" height="7" rx="2" />
  </svg>
);

export const IconeGaragem = () => (
  <svg viewBox="0 0 24 24" strokeWidth="1.8" {...traco} aria-hidden="true">
    <path d="M3 10l9-6 9 6v10H3z" />
    <path d="M7 20v-7h10v7M7 16h10" />
  </svg>
);

export const IconeVoltar = () => (
  <svg viewBox="0 0 24 24" strokeWidth="2" {...traco} aria-hidden="true">
    <path d="M15 18l-6-6 6-6" />
  </svg>
);
