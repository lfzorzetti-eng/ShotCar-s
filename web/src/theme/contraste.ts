/** Contraste WCAG 2.x. Sem React. */

type Rgba = readonly [number, number, number, number];

/** Lê "#rgb", "#rrggbb" ou "rgba(r, g, b, a)". */
export function lerCor(cor: string): Rgba {
  const hex = cor.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    const h = hex[1].length === 3 ? [...hex[1]].map((c) => c + c).join('') : hex[1];
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).concat(1) as unknown as Rgba;
  }
  const fn = cor.match(/^rgba?\(([^)]+)\)$/i);
  if (fn) {
    const [r, g, b, a = '1'] = fn[1].split(',').map((p) => p.trim());
    return [Number(r), Number(g), Number(b), Number(a)];
  }
  throw new Error(`Cor que não sei ler: ${cor}`);
}

/** Cor com transparência pintada sobre um fundo opaco. */
export function misturar(frente: string, fundo: string): Rgba {
  const [r, g, b, a] = lerCor(frente);
  const [fr, fg, fb] = lerCor(fundo);
  return [r * a + fr * (1 - a), g * a + fg * (1 - a), b * a + fb * (1 - a), 1];
}

function luminancia([r, g, b]: Rgba): number {
  const canal = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(b);
}

/** Razão de contraste entre texto e fundo (1 a 21). Texto com alfa é misturado ao fundo antes. */
export function razaoContraste(texto: string, fundo: string): number {
  const a = luminancia(misturar(texto, fundo));
  const b = luminancia(lerCor(fundo));
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
