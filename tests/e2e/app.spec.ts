import { expect, test, type Page } from '@playwright/test';

async function loginAndGoHome(page: Page) {
  await page.route('**/api/login', async (route) => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ token: 'fake-jwt' }) });
  });
  await page.goto('/login');
  await page.locator('#auth-email input').fill('jogador@example.com');
  await page.locator('#auth-password input').fill('senha1234');
  await page.getByRole('button', { name: 'Entrar na pelada' }).click();
  await expect(page).toHaveURL(/\/home$/);
}

test('visits the app root url', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole('heading', { name: 'Entre em campo' })).toBeVisible();
  await page.getByRole('tab', { name: 'Criar conta' }).click();
  await expect(page.getByRole('heading', { name: 'Crie sua conta' })).toBeVisible();
});

test('redirects unauthenticated access to /home back to login', async ({ page }) => {
  await page.goto('/home');
  await expect(page).toHaveURL(/\/login$/);
});

test('logs in and opens the home sidebar on mobile', async ({ page }) => {
  await loginAndGoHome(page);
  await page.locator('ion-menu-button').click();
  await expect(page.getByText('Peladas', { exact: true })).toBeVisible();
  await expect(page.locator('ion-menu ion-label').getByText('Financeiro', { exact: true })).toBeVisible();
});

test('shows mock home data and updates presence after login', async ({ page }) => {
  await loginAndGoHome(page);
  await expect(page.locator('.section-kicker').getByText('PRÓXIMA PELADA', { exact: true })).toBeVisible();
  await expect(page.locator('.section-kicker').getByText('ÚLTIMA PELADA', { exact: true })).toBeVisible();
  await expect(page.getByText('14 de 18')).toBeVisible();
  await page.getByRole('button', { name: 'Confirmar presença' }).click();
  await expect(page.getByText('15 de 18')).toBeVisible();
  await expect(page.getByText('Sua presença está confirmada')).toBeVisible();
});
