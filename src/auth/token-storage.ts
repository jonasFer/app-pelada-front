import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';
import { SecureStoragePlugin } from 'capacitor-secure-storage-plugin';

const TOKEN_KEY = 'girapelada_auth_token';

/**
 * No build nativo o token fica no Keychain/Keystore (criptografado) via
 * capacitor-secure-storage-plugin. No PWA não há como criptografar no
 * navegador — usamos @capacitor/preferences sabendo que essa é uma
 * limitação conhecida (ver agent_docs/security.md); nunca localStorage
 * ou sessionStorage direto.
 */
export const tokenStorage = {
  async get(): Promise<string | null> {
    if (Capacitor.isNativePlatform()) {
      try {
        const { value } = await SecureStoragePlugin.get({ key: TOKEN_KEY });
        return value ?? null;
      } catch {
        return null;
      }
    }
    const { value } = await Preferences.get({ key: TOKEN_KEY });
    return value ?? null;
  },

  async set(token: string): Promise<void> {
    if (Capacitor.isNativePlatform()) {
      await SecureStoragePlugin.set({ key: TOKEN_KEY, value: token });
      return;
    }
    await Preferences.set({ key: TOKEN_KEY, value: token });
  },

  async clear(): Promise<void> {
    if (Capacitor.isNativePlatform()) {
      try {
        await SecureStoragePlugin.remove({ key: TOKEN_KEY });
      } catch {
        // chave pode já não existir
      }
      return;
    }
    await Preferences.remove({ key: TOKEN_KEY });
  },
};
