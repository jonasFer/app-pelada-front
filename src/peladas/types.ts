export interface Pelada {
  id: string;
  name: string;
  invite_code: string;
  created_at: string;
}

export type MemberRole = 'ADMIN' | 'PLAYER' | 'STAFF';
export type MemberStatus = 'ACTIVE' | 'INACTIVE';

export interface Member {
  id: string;
  user_id: string | null;
  name: string;
  phone: string | null;
  email: string | null;
  role: MemberRole;
  preferred_position: string | null;
  skill_rating: number | null;
  status: MemberStatus;
  created_at: string;
}

export interface JoinCandidate {
  id: string;
  pelada_id: string;
  name: string;
  phone: string | null;
  email: string | null;
  preferred_position: string | null;
}

export type JoinResult =
  | { status: 'joined'; membership: { id: string; pelada_id: string; name: string; role: MemberRole } }
  | { status: 'candidates_found'; candidates: JoinCandidate[] };

export type LinkRequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface LinkRequest {
  id: string;
  membership_id: string;
  requested_by: { id: string; name: string };
  status: LinkRequestStatus;
  created_at: string;
  resolved_at: string | null;
}
