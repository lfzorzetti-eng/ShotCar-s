/**
 * Piso visual (Guia-Visual-e-Anti-Slop do vault). Varre .ts/.tsx fora de theme/, entities/ e testes
 * e falha com o que tem "cara de interface gerada". Exceção pontual: comentário `slop:ok <regra> <motivo>`
 * na linha ou na anterior. O CSS (theme/estilo.css) fica fora: ver docs/VISUAL.md.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const RAIZ = path.resolve(__dirname, '..');
const IGNORAR = /(^|\/)(theme|entities|__tests__|test-utils)(\/|$)|\.test\.tsx?$/;

const REGRAS: [string, RegExp][] = [
  ['hex', /['"`]#[0-9a-fA-F]{3,8}['"`]/],
  ['rgba', /rgba?\(/],
  ['sombra', /boxShadow|textShadow/],
  ['fonte', /fontFamily|fontSize\s*:\s*\d/],
  ['gradiente', /linear-gradient|radial-gradient|<linearGradient|<radialGradient/],
  ['escala', /:active[^{]*{[^}]*scale|whileTap/],
  ['pilula', /borderRadius\s*:\s*999/],
  ['emoji', /\p{Extended_Pictographic}/u],
];

function arquivos(dir: string): string[] {
  return readdirSync(dir).flatMap((nome) => {
    const caminho = path.join(dir, nome);
    if (statSync(caminho).isDirectory()) return arquivos(caminho);
    return /\.tsx?$/.test(nome) ? [caminho] : [];
  });
}

describe('visual-slop', () => {
  const alvo = arquivos(RAIZ).filter((f) => !IGNORAR.test(path.relative(RAIZ, f)));

  it('tem arquivos para checar', () => expect(alvo.length).toBeGreaterThan(10));

  it.each(REGRAS)('%s', (regra, padrao) => {
    const achados: string[] = [];
    for (const arquivo of alvo) {
      const linhas = readFileSync(arquivo, 'utf8').split('\n');
      linhas.forEach((linha, i) => {
        const liberado = new RegExp(`slop:ok ${regra}\\b`);
        if (padrao.test(linha) && !liberado.test(linha) && !liberado.test(linhas[i - 1] ?? '')) {
          achados.push(`${path.relative(RAIZ, arquivo)}:${i + 1}  ${linha.trim()}`);
        }
      });
    }
    expect(achados).toEqual([]);
  });
});
