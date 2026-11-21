import { ref } from 'vue';

/**
 * Estado de sessão compartilhado entre src/auth (dono da lógica de
 * login/logout) e src/shared/http (precisa do token para montar o header
 * Authorization sem criar import circular com src/auth).
 */
export const token = ref<string | null>(null);
export const isReady = ref(false);
