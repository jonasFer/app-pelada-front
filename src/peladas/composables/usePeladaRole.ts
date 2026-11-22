import { computed, ref } from 'vue';
import type { ComputedRef, Ref } from 'vue';

import { useAuth } from '../../auth/useAuth';
import * as peladasApi from '../api';
import { resolveSelfMembership } from '../membership';
import type { MemberRole } from '../types';

/**
 * Resolve o papel do usuário logado numa pelada, buscando a lista de
 * membros. Para telas que já carregam `listMembers` por outro motivo
 * (ex. a tabela de jogadores), prefira `resolveSelfMembership` direto
 * sobre essa lista, para não duplicar a chamada.
 */
export function usePeladaRole(peladaId: string): {
  role: Ref<MemberRole | null>;
  membershipId: Ref<string | null>;
  isAdmin: ComputedRef<boolean>;
  isMember: ComputedRef<boolean>;
  isLoading: Ref<boolean>;
  load: () => Promise<void>;
} {
  const { currentUserId } = useAuth();
  const role = ref<MemberRole | null>(null);
  const membershipId = ref<string | null>(null);
  const isLoading = ref(true);

  const isAdmin = computed(() => role.value === 'ADMIN');
  const isMember = computed(() => role.value !== null);

  async function load() {
    isLoading.value = true;
    try {
      const members = await peladasApi.listMembers(peladaId);
      const self = resolveSelfMembership(members, currentUserId.value);
      role.value = self.role;
      membershipId.value = self.membershipId;
    } catch {
      role.value = null;
      membershipId.value = null;
    } finally {
      isLoading.value = false;
    }
  }

  return { role, membershipId, isAdmin, isMember, isLoading, load };
}
