import { computed, ref } from 'vue';

import { isReady, token } from '../shared/session';

import * as authApi from './api';
import { tokenStorage } from './token-storage';

const isAuthenticated = computed(() => token.value !== null);

/**
 * Dados do usuário logado, vindos de `GET /api/me` (ver
 * `docs/perfil-usuario.md`). No cadastro, o nome já digitado é usado como
 * valor otimista imediato em `currentUserName`, antes da resposta do
 * endpoint confirmar `currentUserId`.
 */
const currentUserId = ref<string | null>(null);
const currentUserName = ref<string | null>(null);

async function fetchCurrentUser(): Promise<void> {
  try {
    const user = await authApi.getCurrentUser();
    currentUserId.value = user.id;
    currentUserName.value = user.name;
  } catch {
    // Se a chamada falhar (ex.: backend fora do ar), mantém o que já tinha.
  }
}

async function restore(): Promise<void> {
  if (isReady.value) return;
  token.value = await tokenStorage.get();
  isReady.value = true;
  if (token.value) await fetchCurrentUser();
}

async function login(email: string, password: string): Promise<void> {
  const { token: newToken } = await authApi.login({ email, password });
  token.value = newToken;
  await tokenStorage.set(newToken);
  await fetchCurrentUser();
}

async function register(name: string, email: string, password: string): Promise<void> {
  const { token: newToken } = await authApi.register({ name, email, password });
  token.value = newToken;
  currentUserName.value = name;
  await tokenStorage.set(newToken);
  await fetchCurrentUser();
}

async function logout(): Promise<void> {
  token.value = null;
  currentUserId.value = null;
  currentUserName.value = null;
  await tokenStorage.clear();
}

export function useAuth(): {
  token: typeof token;
  isReady: typeof isReady;
  isAuthenticated: typeof isAuthenticated;
  currentUserId: typeof currentUserId;
  currentUserName: typeof currentUserName;
  restore: typeof restore;
  login: typeof login;
  register: typeof register;
  logout: typeof logout;
  forgotPassword: typeof authApi.forgotPassword;
  resetPassword: typeof authApi.resetPassword;
} {
  return {
    token,
    isReady,
    isAuthenticated,
    currentUserId,
    currentUserName,
    restore,
    login,
    register,
    logout,
    forgotPassword: authApi.forgotPassword,
    resetPassword: authApi.resetPassword,
  };
}
