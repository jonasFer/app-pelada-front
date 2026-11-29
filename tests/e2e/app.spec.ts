import { expect, test, type Page } from '@playwright/test';

async function loginAndGoHome(page: Page, attendance = { status: 'PENDING' }) {
  await page.route('**/api/login', async (route) => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ token: 'fake-jwt' }) });
  });
  await page.route('**/api/me', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ id: 'u1', name: 'João Silva' }),
    }),
  );
  await page.route('**/api/peladas', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([
        {
          id: 'p1',
          name: 'Pelada Central',
          invite_code: 'WXZH4GBS',
          schedule: { weekday: 'SAT', start_time: '16:00', end_time: '18:00', place: 'Quadra Central' },
          capacity: 18,
          team_count: 3,
          players_per_team: 6,
          team_assignment_mode: 'DRAW',
          created_at: '2026-01-01',
        },
      ]),
    }),
  );
  await page.route('**/api/peladas/p1/members', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([
        {
          id: 'm1',
          user_id: 'u1',
          name: 'João Silva',
          role: 'PLAYER',
          status: 'ACTIVE',
          preferred_positions: [],
          skill_rating: null,
          is_monthly_member: false,
        },
      ]),
    }),
  );
  await page.route('**/api/peladas/p1/rodada-atual', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        id: 'r1',
        date: '2026-11-28',
        start_time: '16:00',
        end_time: '18:00',
        place: 'Quadra Central',
        capacity: 18,
        confirmed_count: attendance.status === 'CONFIRMED' ? 15 : 14,
        team_count: 3,
        teams_drawn: false,
        players: [{ id: 'm1', name: 'João Silva', presence: attendance.status, team: null }],
      }),
    }),
  );
  await page.route('**/api/rodadas/r1/presencas/m1', async (route) => {
    attendance.status = (route.request().postDataJSON() as { status: string }).status;
    await route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
  });
  await page.route('**/api/peladas/p1/financeiro?*', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ month: '2026-11', monthly_fee_cents: 0, is_admin: false, charges: [] }),
    }),
  );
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
  await expect(page.locator('ion-menu ion-label').getByText('Financeiro', { exact: true })).toHaveCount(0);
});

test('shows the finance menu and current month payments to an admin', async ({ page }) => {
  const paymentUpdates: boolean[] = [];
  await page.route('**/api/financeiro/acesso', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ has_admin_access: true }) }),
  );
  await page.route('**/api/financeiro?*', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        start_date: '2026-11-01',
        end_date: '2026-11-30',
        payments: [
          {
            id: 'c1',
            pelada_id: 'p1',
            pelada_name: 'Pelada Central',
            member_id: 'm1',
            member_name: 'João',
            kind: 'MONTHLY',
            reference_date: '2026-11-01',
            amount_cents: 2500,
            paid_at: null,
            status: 'PENDING',
          },
        ],
      }),
    }),
  );
  await page.route('**/api/financeiro/cobrancas/c1/pagamento', (route) => {
    const paid = (route.request().postDataJSON() as { paid: boolean }).paid;
    paymentUpdates.push(paid);
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ id: 'c1', paid_at: paid ? '2026-11-27T12:00:00+00:00' : null }),
    });
  });
  await loginAndGoHome(page);
  await page.locator('ion-menu-button').click();
  await page.locator('ion-menu ion-item').filter({ hasText: 'Financeiro' }).click();
  await expect(page).toHaveURL(/\/financeiro$/);
  await expect(page.getByRole('heading', { name: 'Pagamentos', exact: true })).toBeVisible();
  await expect(page.getByRole('cell', { name: 'João' })).toBeVisible();
  await expect(page.getByRole('cell', { name: 'Pendente' })).toBeVisible();
  await page.getByRole('button', { name: 'Marcar como pago' }).click();
  await expect(page.getByRole('cell', { name: 'Pago', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Voltar a pendente' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Confirmar' }).click();
  await expect(page.getByRole('cell', { name: 'Pendente' })).toBeVisible();
  expect(paymentUpdates).toEqual([true, false]);
});

test('shows real home data and updates presence after login', async ({ page }) => {
  await loginAndGoHome(page);
  await expect(page.locator('.section-kicker').getByText('PRÓXIMA PELADA', { exact: true })).toBeVisible();
  await expect(page.getByText('ÚLTIMA PELADA')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Pelada Central' })).toBeVisible();
  await expect(page.getByText('14 de 18')).toBeVisible();
  await page.getByRole('button', { name: 'Confirmar presença' }).click();
  await expect(page.getByText('15 de 18')).toBeVisible();
  await expect(page.getByText('Sua presença está confirmada')).toBeVisible();
});

test('asks for confirmation before joining from an invite link, including after login', async ({ page }) => {
  let joinRequests = 0;
  await page.route('**/api/convites/WXZH4GBS', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ id: 'p1', name: 'Pelada Central' }),
    }),
  );
  await page.route('**/api/login', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ token: 'fake-jwt' }) }),
  );
  await page.route('**/api/me', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ id: 'u1', name: 'João Silva' }),
    }),
  );
  await page.route('**/api/peladas/join', async (route) => {
    joinRequests++;
    await route.fulfill({
      status: 201,
      contentType: 'application/json',
      body: JSON.stringify({
        status: 'joined',
        membership: { id: 'm1', pelada_id: 'p1', name: 'João Silva', role: 'PLAYER' },
      }),
    });
  });
  await page.goto('/convite/WXZH4GBS');
  await expect(page.getByRole('heading', { name: 'Pelada Central' })).toBeVisible();
  expect(joinRequests).toBe(0);
  await page.locator('ion-card-content').getByRole('button', { name: 'Entrar na pelada' }).click();
  await expect(page).toHaveURL(/\/login\?redirect=/);
  expect(joinRequests).toBe(0);
  await page.locator('#auth-email input').fill('jogador@example.com');
  await page.locator('#auth-password input').fill('senha1234');
  await page.locator('form').getByRole('button', { name: 'Entrar na pelada' }).click();
  await expect(page).toHaveURL(/\/convite\/WXZH4GBS$/);
  expect(joinRequests).toBe(0);
  await page.locator('ion-card-content').getByRole('button', { name: 'Entrar na pelada' }).click();
  await expect(page).toHaveURL(/\/peladas\/p1$/);
  expect(joinRequests).toBe(1);
});

test('offers a link request when the invite finds an existing player', async ({ page }) => {
  await page.route('**/api/convites/WXZH4GBS', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ id: 'p1', name: 'Pelada Central' }),
    }),
  );
  await page.route('**/api/peladas/join', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        status: 'candidates_found',
        candidates: [
          { id: 'm1', pelada_id: 'p1', name: 'João Silva', phone: null, email: null, preferred_positions: [] },
        ],
      }),
    }),
  );
  await page.route('**/api/peladas/p1/members/m1/link-requests', (route) =>
    route.fulfill({ status: 201, contentType: 'application/json', body: '{}' }),
  );
  await page.route('**/api/login', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ token: 'fake-jwt' }) }),
  );
  await page.route('**/api/me', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ id: 'u1', name: 'João Silva' }),
    }),
  );
  await page.goto('/login');
  await page.locator('#auth-email input').fill('jogador@example.com');
  await page.locator('#auth-password input').fill('senha1234');
  await page.locator('form').getByRole('button', { name: 'Entrar na pelada' }).click();
  await page.goto('/convite/WXZH4GBS');
  await page.locator('ion-card-content').getByRole('button', { name: 'Entrar na pelada' }).click();
  await expect(page.getByText('João Silva')).toBeVisible();
  await page.getByRole('button', { name: 'Esse sou eu' }).click();
  await expect(page.getByText('Pedido enviado')).toBeVisible();
});
