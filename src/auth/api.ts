import { parseErrorResponse } from './errors';

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

async function postJson<T>(path: string, payload: unknown): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  if (response.status === 204 || response.status === 202) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

interface TokenResponse {
  token: string;
}

export function register(params: { name: string; email: string; password: string }): Promise<TokenResponse> {
  return postJson<TokenResponse>('/api/register', params);
}

export function login(params: { email: string; password: string }): Promise<TokenResponse> {
  return postJson<TokenResponse>('/api/login', params);
}

export function forgotPassword(params: { email: string }): Promise<void> {
  return postJson<void>('/api/forgot-password', params);
}

export function resetPassword(params: { token: string; new_password: string }): Promise<void> {
  return postJson<void>('/api/reset-password', params);
}
