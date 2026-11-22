import { getJson, postJson } from '../shared/http';

interface TokenResponse {
  token: string;
}

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
}

/**
 * Depende de `GET /api/me`, que ainda não existe no backend — ver
 * `docs/perfil-usuario.md`. Até existir, as chamadas falham e quem chama
 * trata o erro silenciosamente.
 */
export function getCurrentUser(): Promise<CurrentUser> {
  return getJson<CurrentUser>('/api/me');
}

export function register(params: { name: string; email: string; password: string }): Promise<TokenResponse> {
  return postJson<TokenResponse>('/api/register', params, { auth: false });
}

export function login(params: { email: string; password: string }): Promise<TokenResponse> {
  return postJson<TokenResponse>('/api/login', params, { auth: false });
}

export function forgotPassword(params: { email: string }): Promise<void> {
  return postJson<void>('/api/forgot-password', params, { auth: false });
}

export function resetPassword(params: { token: string; new_password: string }): Promise<void> {
  return postJson<void>('/api/reset-password', params, { auth: false });
}
