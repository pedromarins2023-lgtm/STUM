import { test, expect } from '@playwright/test';

test('deve fazer login com sucesso no STUM', async ({ page }) => {
  await page.goto('/login?returnUrl=/login');

  await page.locator('#email').fill('pedro@stum.com');
  await page.locator('#senha').fill('12345678');

  await page.getByRole('button', { name: 'ENTRAR' }).click();

  await page.waitForTimeout(1200);

  console.log(
    'Sessão:',
    await page.evaluate(() =>
      sessionStorage.getItem('stum.auth.session')
    )
  );
});

test('deve adicionar um produto ao carrinho', async ({ page }) => {
  await page.goto('/login');

  await page.locator('#email').fill('pedro@stum.com');
  await page.locator('#senha').fill('12345678');

  await page.getByRole('button', { name: 'ENTRAR' }).click();

  // Espera o login terminar
  await page.waitForTimeout(1200);

  // Verifica se a sessão continua salva
  console.log(
    'Sessão após login:',
    await page.evaluate(() =>
      sessionStorage.getItem('stum.auth.session')
    )
  );

  await page.goto('/produtos');

  const botaoCarrinho = page
    .getByRole('button', { name: 'Adicionar ao carrinho' })
    .first();

  await expect(botaoCarrinho).toBeVisible();

  await botaoCarrinho.click();

  const carrinho = page.getByRole('button', {
    name: 'Ir para o carrinho',
  });

  await expect(carrinho).toBeVisible();

  await carrinho.click();

  await expect(page).toHaveURL(/\/carrinho/);
  await expect(page.getByText('Seu carrinho')).toBeVisible();

  const botaoFinalizar = page.getByRole('link', {
    name: /Ir para checkout/i,
  });

  await expect(botaoFinalizar).toBeVisible();
  await botaoFinalizar.click();

  await expect(page).toHaveURL(/\/checkout/);
});