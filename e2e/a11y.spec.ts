/** Acessibilidade com axe-core em cada tela. `contraste` mede o contraste na página renderizada. */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { abrirLimpo, entrarComoTeste, revelarTudo } from './apoio';

test.use({ reducedMotion: 'reduce' });

const TELAS = [
  ['início', '/#/', false],
  ['álbuns', '/#/albuns', true],
  ['álbum', '/#/album/volkswagen', true],
  ['garagem', '/#/garagem', true],
  ['câmera', '/#/camera', true],
] as const;

async function irPara(page: Page, caminho: string, logado: boolean) {
  await abrirLimpo(page);
  if (logado) {
    await entrarComoTeste(page);
    await page.goto(caminho);
    await expect(page.locator('main h1')).toBeVisible();
  }
  await revelarTudo(page);
  await page.waitForTimeout(300);
}

const resumo = (violacoes: { id: string; nodes: { target: unknown }[] }[]) => violacoes.map((v) => `${v.id}: ${v.nodes.map((n) => String(n.target)).join(' | ')}`);

for (const [nome, caminho, logado] of TELAS) {
  test(`a11y: ${nome}`, async ({ page }) => {
    await irPara(page, caminho, logado);
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).disableRules(['color-contrast']).analyze();
    expect(resumo(r.violations)).toEqual([]);
  });

  test(`contraste: ${nome}`, async ({ page }) => {
    await irPara(page, caminho, logado);
    const r = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
    expect(resumo(r.violations)).toEqual([]);
  });
}

test('a11y: janela de login aberta', async ({ page }) => {
  await abrirLimpo(page);
  await page.getByRole('button', { name: 'Já tenho conta' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.waitForTimeout(500);
  const r = await new AxeBuilder({ page }).include('.auth-card').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(resumo(r.violations)).toEqual([]);
});
