import { getJson, patchJson, postJson } from '../shared/http';

import type { JoinResult, LinkRequest, Member, Pelada } from './types';

export function createPelada(name: string): Promise<Pelada> {
  return postJson<Pelada>('/api/peladas', { name });
}

export function listPeladas(): Promise<Pelada[]> {
  return getJson<Pelada[]>('/api/peladas');
}

export function getPelada(peladaId: string): Promise<Pelada> {
  return getJson<Pelada>(`/api/peladas/${peladaId}`);
}

export function listMembers(peladaId: string): Promise<Member[]> {
  return getJson<Member[]>(`/api/peladas/${peladaId}/members`);
}

export function addMember(
  peladaId: string,
  params: { name: string; phone?: string; email?: string; preferred_position?: string; skill_rating?: number },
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
    preferred_position: string;
    skill_rating: number;
    status: 'ACTIVE' | 'INACTIVE';
  }>,
): Promise<Member> {
  return patchJson<Member>(`/api/peladas/${peladaId}/members/${memberId}`, params);
}

export function joinPelada(inviteCode: string): Promise<JoinResult> {
  return postJson<JoinResult>('/api/peladas/join', { invite_code: inviteCode });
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
