import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { getCurrentUser, login, register, forgotPassword, resetPassword } from '@/auth/api';
import { ApiError } from '@/shared/http-errors';

function jsonResponse(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status });
}

describe('auth api', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test('login returns the token on success', async () => {
    vi.mocked(fetch).mockResolvedValue(jsonResponse(200, { token: 'abc123' }));

    const result = await login({ email: 'jogador@example.com', password: 'senha1234' });

    expect(result).toEqual({ token: 'abc123' });
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/login'),
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ 'Content-Type': 'application/json', Accept: 'application/json' }),
      }),
    );
  });

  test('login throws ApiError with generic message on 401', async () => {
    vi.mocked(fetch).mockResolvedValue(jsonResponse(401, { message: 'Invalid credentials.' }));

    await expect(login({ email: 'x@x.com', password: 'wrong' })).rejects.toMatchObject({
      status: 401,
      message: 'Invalid credentials.',
    });
  });

  test('register throws ApiError with violations on 422', async () => {
    vi.mocked(fetch).mockResolvedValue(
      jsonResponse(422, {
        detail: 'email: This value is not a valid email address.',
        violations: [{ propertyPath: 'email', title: 'This value is not a valid email address.' }],
      }),
    );

    await expect(register({ name: 'A', email: 'nao-e-email', password: '123' })).rejects.toSatisfy(
      (error: unknown) =>
        error instanceof ApiError && error.status === 422 && error.violations[0]?.propertyPath === 'email',
    );
  });

  test('register throws ApiError on 409 duplicate email', async () => {
    vi.mocked(fetch).mockResolvedValue(jsonResponse(409, { message: 'Email already in use.' }));

    await expect(register({ name: 'A', email: 'a@a.com', password: '12345678' })).rejects.toMatchObject({
      status: 409,
    });
  });

  test('forgotPassword resolves without a body on 202', async () => {
    vi.mocked(fetch).mockResolvedValue(new Response(null, { status: 202 }));

    await expect(forgotPassword({ email: 'a@a.com' })).resolves.toBeUndefined();
  });

  test('resetPassword resolves without a body on 204', async () => {
    vi.mocked(fetch).mockResolvedValue(new Response(null, { status: 204 }));

    await expect(resetPassword({ token: 't', new_password: '12345678' })).resolves.toBeUndefined();
  });

  test('resetPassword throws ApiError on invalid/expired token (400)', async () => {
    vi.mocked(fetch).mockResolvedValue(jsonResponse(400, { message: 'Invalid or expired reset token.' }));

    await expect(resetPassword({ token: 't', new_password: '12345678' })).rejects.toMatchObject({ status: 400 });
  });

  test('getCurrentUser returns the logged-in user', async () => {
    vi.mocked(fetch).mockResolvedValue(
      jsonResponse(200, { id: '1', name: 'Jogador Exemplo', email: 'jogador@example.com' }),
    );

    const user = await getCurrentUser();

    expect(user).toEqual({ id: '1', name: 'Jogador Exemplo', email: 'jogador@example.com' });
    expect(fetch).toHaveBeenCalledWith(expect.stringContaining('/api/me'), expect.objectContaining({ method: 'GET' }));
  });

  test('getCurrentUser throws ApiError on an expired/invalid token (401)', async () => {
    vi.mocked(fetch).mockResolvedValue(jsonResponse(401, { message: 'Expired token.' }));

    await expect(getCurrentUser()).rejects.toMatchObject({ status: 401 });
  });
});
