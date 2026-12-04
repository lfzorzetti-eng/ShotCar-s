/**
 * Tokens do tema escuro (único tema do app). O CSS em estilo.css usa as mesmas variáveis em :root;
 * o teste theme/__tests__/tokens.test.ts falha se os dois saírem de sincronia.
 */
import type { Raridade } from '@/models';

export const cores = Object.freeze({
  obsidian: '#05060b',
  midnight: '#0a1028',
  ink: '#f4f6ff',
  muted: '#9aa3ba',
  faint: 'rgba(244, 246, 255, 0.5)',
  glass: 'rgba(255, 255, 255, 0.07)',
  glassStrong: 'rgba(255, 255, 255, 0.11)',
  edge: 'rgba(255, 255, 255, 0.16)',
  rule: 'rgba(255, 255, 255, 0.09)',
  blue: '#4f7bff',
  violet: '#8b5cf6',
});

/** Cor de cada raridade: é dado, só aparece em selo, borda de carta e barra. */
export const coresRaridade: Readonly<Record<Raridade, string>> = Object.freeze({
  comum: '#b4bccb',
  incomum: '#5ee6a8',
  raro: '#5ba8ff',
  epico: '#b98cff',
  lendario: '#ffc46b',
});

/** Pintura das silhuetas SVG (components/ui/Silhuetas.tsx). */
export const silhueta = Object.freeze({
  claro: '#e9eeff',
  escuro: '#7d8bb3',
  vidro: '#1a2140',
  pneu: '#0c0f1c',
  roda: '#5a6488',
});

/** Nome da variável CSS de cada token de `cores` (camelCase → kebab-case). */
export const variavelCss = (token: keyof typeof cores) => `--${token.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
