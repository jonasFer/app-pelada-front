import { postJson } from '../shared/http';

interface TokenResponse {
  token: string;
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
