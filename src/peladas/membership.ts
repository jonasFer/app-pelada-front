import type { Member, MemberRole } from './types';

export interface SelfMembership {
  membershipId: string | null;
  role: MemberRole | null;
}

/**
 * Resolve o vínculo do usuário logado dentro de uma pelada, a partir de
 * uma lista de membros já carregada. Centraliza a regra usada em várias
 * telas para decidir o que um admin pode fazer vs. um jogador comum.
 */
export function resolveSelfMembership(members: Member[], currentUserId: string | null): SelfMembership {
  const self = members.find((member) => member.user_id === currentUserId);
  return { membershipId: self?.id ?? null, role: self?.role ?? null };
}

export function isAdminMembership(self: SelfMembership): boolean {
  return self.role === 'ADMIN';
}
