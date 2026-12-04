/** Screenshot de cada tela (celular × computador), com movimento reduzido para sair estável. */
import { expect, test } from '@playwright/test';
import { abrirLimpo, entrarComoTeste, revelarTudo } from './apoio';

test.use({ reducedMotion: 'reduce' });

const opcoes = { fullPage: true, animations: 'disabled' as const };

test('início', async ({ page }) => {
  await abrirLimpo(page);
  await revelarTudo(page);
  await expect(page).toHaveScreenshot('inicio.png', opcoes);
});

test('login', async ({ page }) => {
  await abrirLimpo(page);
  await page.getByRole('button', { name: 'Já tenho conta' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page).toHaveScreenshot('login.png', { animations: 'disabled' });
});

for (const [nome, caminho, titulo] of [
  ['albuns', '/#/albuns', 'Álbuns'],
  ['album', '/#/album/volkswagen', 'Volkswagen'],
  ['garagem', '/#/garagem', 'Garagem'],
] as const) {
  test(nome, async ({ page }) => {
    await abrirLimpo(page);
    await entrarComoTeste(page);
    await page.goto(caminho);
    await expect(page.getByRole('heading', { name: titulo, level: 1 })).toBeVisible();
    await expect(page.locator('.slot, .brand-tile').first()).toBeVisible();
    await revelarTudo(page);
    // O toast de boas-vindas some sozinho; esconde para não depender do tempo.
    await page.addStyleTag({ content: '.toast { visibility: hidden !important; }' });
    await expect(page).toHaveScreenshot(`${nome}.png`, opcoes);
  });
}

test('câmera', async ({ page }) => {
  await abrirLimpo(page, '/#/', { slug: 'porsche-911', confianca: 0.3, palpites: ['porsche-911', 'porsche-panamera', 'porsche-cayenne'] });
  await entrarComoTeste(page);
  await page.goto('/#/camera');
  await expect(page.getByRole('heading', { name: 'Pronto para capturar' })).toBeVisible();
  await page.getByRole('button', { name: 'Capturar' }).click();
  await expect(page.getByRole('heading', { name: 'Qual destes?' })).toBeVisible();
  await page.addStyleTag({ content: '.toast { visibility: hidden !important; }' });
  // O vídeo da câmera falsa muda a cada quadro: fica fora da comparação.
  await expect(page).toHaveScreenshot('camera.png', { ...opcoes, mask: [page.locator('video')] });
});
