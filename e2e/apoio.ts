/** Atalhos dos testes E2E. */
import { expect, type Page } from '@playwright/test';

export const CONTA_TESTE = { email: 'teste@shotcars.app', senha: 'teste123' };

/** Mesmo formato de `Sorteio` do mock (web/src/infrastructure/mock). */
export interface Sorteio {
  slug: string;
  confianca: number;
  palpites: string[];
}

/** Começa do zero (mock limpo) e, se pedido, fixa o que a "IA" responde. */
export async function abrirLimpo(page: Page, caminho = '/#/', sorteio?: Sorteio) {
  await page.addInitScript(
    ([s]) => {
      if (sessionStorage.getItem('e2e-iniciado')) return;
      sessionStorage.setItem('e2e-iniciado', '1');
      localStorage.clear();
      if (s) localStorage.setItem('shotcars-mock-sorteio', s);
    },
    [sorteio ? JSON.stringify(sorteio) : ''],
  );
  await page.goto(caminho);
}

export async function entrarComoTeste(page: Page) {
  // "Já tenho conta" existe nas duas larguras; o "Entrar" do topo some no celular.
  await page.getByRole('button', { name: 'Já tenho conta' }).click();
  await page.getByRole('button', { name: 'Entrar com a conta de teste' }).click();
  await expect(page).toHaveURL(/#\/albuns$/);
  await expect(page.getByRole('heading', { name: 'Álbuns', level: 1 })).toBeVisible();
}

/** Liga todas as entradas por scroll, para ver e medir a página inteira. */
export async function revelarTudo(page: Page) {
  await page.evaluate(() => document.querySelectorAll('.reveal').forEach((e) => e.classList.add('is-in')));
}
