import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

vi.mock('@/auth/token-storage', () => ({
  tokenStorage: {
    get: vi.fn().mockResolvedValue(null),
    set: vi.fn().mockResolvedValue(undefined),
    clear: vi.fn().mockResolvedValue(undefined),
  },
}));

function jsonResponse(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status });
}

describe('useAuth', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test('login stores the token and marks the user as authenticated', async () => {
    const { tokenStorage } = await import('@/auth/token-storage');
    const { useAuth } = await import('@/auth/useAuth');
    vi.mocked(fetch).mockResolvedValue(jsonResponse(200, { token: 'abc123' }));

    const auth = useAuth();
    await auth.login('jogador@example.com', 'senha1234');

    expect(auth.isAuthenticated.value).toBe(true);
    expect(tokenStorage.set).toHaveBeenCalledWith('abc123');
  });

  test('login rejects and does not persist a token on invalid credentials', async () => {
    const { tokenStorage } = await import('@/auth/token-storage');
    const { useAuth } = await import('@/auth/useAuth');
    vi.mocked(fetch).mockResolvedValue(jsonResponse(401, { message: 'Invalid credentials.' }));

    const auth = useAuth();
    await expect(auth.login('jogador@example.com', 'errada')).rejects.toMatchObject({ status: 401 });

    expect(auth.isAuthenticated.value).toBe(false);
    expect(tokenStorage.set).not.toHaveBeenCalled();
  });

  test('logout clears the token and persisted storage', async () => {
    const { tokenStorage } = await import('@/auth/token-storage');
    const { useAuth } = await import('@/auth/useAuth');
    vi.mocked(fetch).mockResolvedValue(jsonResponse(200, { token: 'abc123' }));

    const auth = useAuth();
    await auth.login('jogador@example.com', 'senha1234');
    await auth.logout();

    expect(auth.isAuthenticated.value).toBe(false);
    expect(tokenStorage.clear).toHaveBeenCalled();
  });
});
