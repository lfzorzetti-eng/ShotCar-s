import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { RARIDADES } from '@/models';
import { cores, coresRaridade, razaoContraste, variavelCss } from '@/theme';

const css = readFileSync(path.resolve(__dirname, '../estilo.css'), 'utf8');
const raiz = css.match(/:root\s*{([^}]*)}/)![1];
const variavel = (nome: string) => raiz.match(new RegExp(`${nome}:\\s*([^;]+);`))?.[1].trim();
const semEspaco = (s?: string) => s?.replace(/\s+/g, '').toLowerCase();

describe('tokens.ts e estilo.css batem', () => {
  it.each(Object.entries(cores))('%s', (token, valor) => {
    expect(semEspaco(variavel(variavelCss(token as keyof typeof cores)))).toBe(semEspaco(valor));
  });
  it.each(RARIDADES)('raridade %s', (r) => {
    expect(semEspaco(variavel(`--r-${r}`))).toBe(semEspaco(coresRaridade[r]));
  });
});

describe('contraste sobre o fundo (obsidian)', () => {
  it('texto principal e secundário passam de 4,5:1', () => {
    expect(razaoContraste(cores.ink, cores.obsidian)).toBeGreaterThanOrEqual(4.5);
    expect(razaoContraste(cores.muted, cores.obsidian)).toBeGreaterThanOrEqual(4.5);
    expect(razaoContraste(cores.faint, cores.obsidian)).toBeGreaterThanOrEqual(4.5);
  });
  it.each(RARIDADES)('cor da raridade %s passa de 4,5:1 (é texto do selo)', (r) => {
    expect(razaoContraste(coresRaridade[r], cores.obsidian)).toBeGreaterThanOrEqual(4.5);
  });
  it('a conta de contraste confere com valores conhecidos', () => {
    expect(razaoContraste('#ffffff', '#000000')).toBeCloseTo(21, 0);
    expect(razaoContraste('#777777', '#ffffff')).toBeCloseTo(4.48, 1);
  });
});
