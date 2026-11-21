import { computed, ref } from 'vue';

import * as authApi from './api';
import { tokenStorage } from './token-storage';

const token = ref<string | null>(null);
const isReady = ref(false);
const isAuthenticated = computed(() => token.value !== null);

async function restore(): Promise<void> {
  if (isReady.value) return;
  token.value = await tokenStorage.get();
  isReady.value = true;
}

async function login(email: string, password: string): Promise<void> {
  const { token: newToken } = await authApi.login({ email, password });
  token.value = newToken;
  await tokenStorage.set(newToken);
}

async function register(name: string, email: string, password: string): Promise<void> {
  const { token: newToken } = await authApi.register({ name, email, password });
  token.value = newToken;
  await tokenStorage.set(newToken);
}

async function logout(): Promise<void> {
  token.value = null;
  await tokenStorage.clear();
}

export function useAuth(): {
  token: typeof token;
  isReady: typeof isReady;
  isAuthenticated: typeof isAuthenticated;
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
    restore,
    login,
    register,
    logout,
    forgotPassword: authApi.forgotPassword,
    resetPassword: authApi.resetPassword,
  };
}
