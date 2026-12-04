import { expect, test } from '@playwright/test';
import { abrirLimpo, entrarComoTeste } from './apoio';

test('criar conta leva aos álbuns vazios', async ({ page }) => {
  await abrirLimpo(page);
  await page.getByRole('button', { name: 'Criar conta' }).first().click();
  const janela = page.getByRole('dialog');
  await janela.getByLabel('E-mail').fill(`nova${Date.now()}@mail.com`);
  await janela.getByLabel('Senha').fill('segredo1');
  await janela.getByRole('button', { name: 'Criar conta' }).last().click();
  await expect(page).toHaveURL(/#\/albuns$/);
  await expect(page.getByText('Conta criada. Aponte a câmera para o primeiro carro.')).toBeVisible();
  await expect(page.getByRole('link', { name: /Volkswagen/ })).toContainText('0 de');
});

test('formulário recusa e-mail inválido sem enviar', async ({ page }) => {
  await abrirLimpo(page);
  await page.getByRole('button', { name: 'Já tenho conta' }).click();
  const janela = page.getByRole('dialog');
  await janela.getByLabel('E-mail').fill('ana@');
  await janela.getByLabel('Senha').fill('123');
  await janela.getByRole('button', { name: 'Entrar', exact: true }).last().click();
  await expect(janela.getByText('Esse e-mail não parece válido. Confira se tem @ e domínio.')).toBeVisible();
  await expect(janela.getByText('A senha precisa ter pelo menos 6 caracteres.')).toBeVisible();
  await expect(janela.getByLabel('E-mail')).toHaveAttribute('aria-invalid', 'true');
});

test('senha errada mostra o erro da API', async ({ page }) => {
  await abrirLimpo(page);
  await page.getByRole('button', { name: 'Já tenho conta' }).click();
  const janela = page.getByRole('dialog');
  await janela.getByLabel('E-mail').fill('teste@shotcars.app');
  await janela.getByLabel('Senha').fill('errada123');
  await janela.getByRole('button', { name: 'Entrar', exact: true }).last().click();
  await expect(janela.getByText('E-mail ou senha incorretos')).toBeVisible();
});

test('rota protegida pede login e volta para onde ia', async ({ page }) => {
  await abrirLimpo(page, '/#/garagem');
  await expect(page).toHaveURL(/#\/$/);
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'Entrar com a conta de teste' }).click();
  await expect(page).toHaveURL(/#\/garagem$/);
  await expect(page.getByRole('heading', { name: 'Garagem', level: 1 })).toBeVisible();
});

test('navega dos álbuns até a marca e volta', async ({ page }) => {
  await abrirLimpo(page);
  await entrarComoTeste(page);
  await page.getByRole('link', { name: /Volkswagen/ }).click();
  await expect(page).toHaveURL(/#\/album\/volkswagen$/);
  await expect(page.getByRole('heading', { name: 'Volkswagen', level: 1 })).toBeVisible();
  await expect(page.getByText('Capturado 3 vezes')).toBeVisible();
  await page.getByRole('link', { name: 'Álbuns' }).first().click();
  await expect(page).toHaveURL(/#\/albuns$/);
});

test('captura com certeza alta entra no álbum', async ({ page }) => {
  await abrirLimpo(page, '/#/', { slug: 'porsche-macan', confianca: 0.93, palpites: [] });
  await entrarComoTeste(page);
  await page.goto('/#/camera');
  await expect(page.getByRole('heading', { name: 'Pronto para capturar' })).toBeVisible();
  await page.getByRole('button', { name: 'Capturar' }).click();
  await expect(page.getByRole('heading', { name: 'Reconhecendo' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Novo carro!' })).toBeVisible();
  await expect(page.getByText('93% de certeza')).toBeVisible();
  await page.getByRole('link', { name: 'Ver álbum' }).click();
  await expect(page).toHaveURL(/#\/album\/porsche$/);
  await expect(page.getByText('Macan')).toBeVisible();
});

test('certeza baixa pede para escolher entre palpites', async ({ page }) => {
  await abrirLimpo(page, '/#/', { slug: 'porsche-911', confianca: 0.3, palpites: ['porsche-911', 'porsche-panamera'] });
  await entrarComoTeste(page);
  await page.goto('/#/camera');
  await expect(page.getByRole('heading', { name: 'Pronto para capturar' })).toBeVisible();
  await page.getByRole('button', { name: 'Capturar' }).click();
  await expect(page.getByRole('heading', { name: 'Qual destes?' })).toBeVisible();
  await page.getByRole('button', { name: /Panamera/ }).click();
  await expect(page.getByRole('heading', { name: 'Novo carro!' })).toBeVisible();
});

test('"nenhum desses" descarta e deixa pronto para outra foto', async ({ page }) => {
  await abrirLimpo(page, '/#/', { slug: 'porsche-911', confianca: 0.3, palpites: ['porsche-911', 'porsche-panamera'] });
  await entrarComoTeste(page);
  await page.goto('/#/camera');
  await expect(page.getByRole('heading', { name: 'Pronto para capturar' })).toBeVisible();
  await page.getByRole('button', { name: 'Capturar' }).click();
  await page.getByRole('button', { name: 'Nenhum desses' }).click();
  await expect(page.getByRole('heading', { name: 'Captura descartada' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Capturar' })).toBeEnabled();
});

test('carro não reconhecido não salva nada', async ({ page }) => {
  await abrirLimpo(page, '/#/', { slug: 'desconhecido', confianca: 0, palpites: [] });
  await entrarComoTeste(page);
  await page.goto('/#/camera');
  await expect(page.getByRole('heading', { name: 'Pronto para capturar' })).toBeVisible();
  await page.getByRole('button', { name: 'Capturar' }).click();
  await expect(page.getByRole('heading', { name: 'Não reconheci esse carro' })).toBeVisible();
  await page.getByRole('button', { name: 'Tentar de novo' }).click();
  await expect(page.getByRole('heading', { name: 'Pronto para capturar' })).toBeVisible();
});

test('sair volta para a apresentação', async ({ page }) => {
  await abrirLimpo(page);
  await entrarComoTeste(page);
  await page.getByRole('button', { name: 'Sair' }).click();
  await expect(page).toHaveURL(/#\/$/);
  await expect(page.getByText('Você saiu da conta')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Todo carro na rua é uma carta.' })).toBeVisible();
});
