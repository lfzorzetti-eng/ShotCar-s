/**
 * Seta única: app → screens → controllers → infrastructure → models.
 * Telas não falam com a infrastructure; componentes de ui/ não conhecem controllers; nada importa de app/.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const RAIZ = path.resolve(__dirname, '..');

/** camada → camadas que ela NÃO pode importar */
const PROIBIDO: Record<string, string[]> = {
  screens: ['infrastructure', 'app'],
  controllers: ['screens', 'app', 'components'],
  infrastructure: ['screens', 'controllers', 'app', 'components'],
  components: ['controllers', 'infrastructure', 'screens', 'app'],
  entities: ['screens', 'controllers', 'infrastructure', 'app', 'components'],
  models: ['screens', 'controllers', 'infrastructure', 'app', 'components', 'entities'],
  theme: ['screens', 'controllers', 'infrastructure', 'app', 'components'],
};

function arquivos(dir: string): string[] {
  return readdirSync(dir).flatMap((nome) => {
    const caminho = path.join(dir, nome);
    if (statSync(caminho).isDirectory()) return nome === '__tests__' ? [] : arquivos(caminho);
    return /\.tsx?$/.test(nome) && !/\.test\.tsx?$/.test(nome) ? [caminho] : [];
  });
}

describe('regra de dependência entre camadas', () => {
  it.each(Object.entries(PROIBIDO))('%s', (camada, proibidas) => {
    const violacoes: string[] = [];
    for (const arquivo of arquivos(path.join(RAIZ, camada))) {
      for (const [, destino] of readFileSync(arquivo, 'utf8').matchAll(/from\s+['"]@\/([a-z-]+)/g)) {
        if (proibidas.includes(destino)) violacoes.push(`${path.relative(RAIZ, arquivo)} → @/${destino}`);
      }
    }
    expect(violacoes).toEqual([]);
  });
});
