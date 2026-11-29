import { getJson, patchJson, postJson } from '../shared/http';

import type {
  DrawTeamsResult,
  JoinResult,
  LinkRequest,
  Member,
  Pelada,
  PresenceStatus,
  Round,
  RoundPlayer,
  Schedule,
  TeamAssignmentMode,
} from './types';

export function createPelada(name: string): Promise<Pelada> {
  return postJson<Pelada>('/api/peladas', { name });
}

export function listPeladas(): Promise<Pelada[]> {
  return getJson<Pelada[]>('/api/peladas');
}

export function getPelada(peladaId: string): Promise<Pelada> {
  return getJson<Pelada>(`/api/peladas/${peladaId}`);
}

export function updatePeladaSchedule(peladaId: string, schedule: Schedule | null): Promise<Pelada> {
  return patchJson<Pelada>(`/api/peladas/${peladaId}`, { schedule });
}

export function updatePeladaName(peladaId: string, name: string): Promise<Pelada> {
  return patchJson<Pelada>(`/api/peladas/${peladaId}`, { name });
}

/**
 * Etapa 1 do módulo de rodada — ver `docs/rodada-semana.md`. Os três
 * campos são opcionais e independentes entre si. `capacity` passa a ser
 * calculado (`team_count × players_per_team`) quando os dois estiverem
 * definidos, sobrescrevendo qualquer valor manual anterior.
 */
export function updatePeladaTeamsConfig(
  peladaId: string,
  params: Partial<{
    team_count: number;
    players_per_team: number;
    team_assignment_mode: TeamAssignmentMode;
  }>,
): Promise<Pelada> {
  return patchJson<Pelada>(`/api/peladas/${peladaId}`, params);
}

export function listMembers(peladaId: string): Promise<Member[]> {
  return getJson<Member[]>(`/api/peladas/${peladaId}/members`);
}

export function addMember(
  peladaId: string,
  params: {
    name: string;
    phone?: string;
    email?: string;
    preferred_positions?: string[];
    skill_rating?: number;
    is_monthly_member?: boolean;
  },
): Promise<Member> {
  return postJson<Member>(`/api/peladas/${peladaId}/members`, params);
}

export function updateMember(
  peladaId: string,
  memberId: string,
  params: Partial<{
    name: string;
    phone: string;
    email: string;
    preferred_positions: string[];
    skill_rating: number;
    is_monthly_member: boolean;
    status: 'ACTIVE' | 'INACTIVE';
  }>,
): Promise<Member> {
  return patchJson<Member>(`/api/peladas/${peladaId}/members/${memberId}`, params);
}

export function joinPelada(inviteCode: string): Promise<JoinResult> {
  return postJson<JoinResult>('/api/peladas/join', { invite_code: inviteCode });
}

export function previewInvite(inviteCode: string): Promise<{ id: string; name: string }> {
  return getJson<{ id: string; name: string }>(`/api/convites/${encodeURIComponent(inviteCode)}`, { auth: false });
}

export function createLinkRequest(peladaId: string, memberId: string): Promise<LinkRequest> {
  return postJson<LinkRequest>(`/api/peladas/${peladaId}/members/${memberId}/link-requests`);
}

export function listLinkRequests(peladaId: string): Promise<LinkRequest[]> {
  return getJson<LinkRequest[]>(`/api/peladas/${peladaId}/link-requests`);
}

export function approveLinkRequest(peladaId: string, requestId: string): Promise<LinkRequest> {
  return postJson<LinkRequest>(`/api/peladas/${peladaId}/link-requests/${requestId}/approve`);
}

export function rejectLinkRequest(peladaId: string, requestId: string): Promise<LinkRequest> {
  return postJson<LinkRequest>(`/api/peladas/${peladaId}/link-requests/${requestId}/reject`);
}

/**
 * Fase 1 do módulo de rodada — ver `docs/rodada-semana.md`. Retorna/cria a
 * rodada da ocorrência mais próxima a partir da agenda da pelada.
 */
export function getRoundSummary(peladaId: string): Promise<Round> {
  return getJson<Round>(`/api/peladas/${peladaId}/rodada-atual`);
}

/**
 * Fase 2 do módulo de rodada — ver `docs/rodada-semana.md`. O próprio
 * jogador altera a própria presença; o administrador da pelada altera a
 * de qualquer membro (inclusive sem conta). Qualquer outro caso: 403.
 */
export function updateRoundPresence(
  roundId: string,
  membershipId: string,
  status: PresenceStatus,
): Promise<RoundPlayer> {
  return patchJson<RoundPlayer>(`/api/rodadas/${roundId}/presencas/${membershipId}`, { status });
}

/**
 * Fase 3 do módulo de rodada — ver `docs/rodada-semana.md`. Só admin da
 * pelada. Sorteia os times entre quem está `CONFIRMED`, balanceando por
 * `skill_rating`. Reexecutar sobrescreve o sorteio anterior do zero.
 */
export function drawRoundTeams(roundId: string): Promise<DrawTeamsResult> {
  return postJson<DrawTeamsResult>(`/api/rodadas/${roundId}/sorteio`);
}
