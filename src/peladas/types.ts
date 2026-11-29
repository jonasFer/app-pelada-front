export type Weekday = 'MON' | 'TUE' | 'WED' | 'THU' | 'FRI' | 'SAT' | 'SUN';

export interface Schedule {
  weekday: Weekday;
  start_time: string;
  end_time: string;
  place: string;
}

export type TeamAssignmentMode = 'DRAW' | 'ARRIVAL_ORDER';

export interface Pelada {
  id: string;
  name: string;
  invite_code: string;
  schedule: Schedule | null;
  capacity: number | null;
  team_count: number | null;
  players_per_team: number | null;
  team_assignment_mode: TeamAssignmentMode;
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
  preferred_positions: string[];
  skill_rating: number | null;
  is_monthly_member: boolean;
  status: MemberStatus;
  created_at: string;
}

export interface JoinCandidate {
  id: string;
  pelada_id: string;
  name: string;
  phone: string | null;
  email: string | null;
  preferred_positions: string[];
}

export type JoinResult =
  | { status: 'joined'; membership: { id: string; pelada_id: string; name: string; role: MemberRole } }
  | { status: 'candidates_found'; candidates: JoinCandidate[] };

export type PresenceStatus = 'CONFIRMED' | 'DECLINED' | 'PENDING';

export interface RoundPlayer {
  id: string;
  name: string;
  presence: PresenceStatus;
  /** Letra do time ("A", "B", "C", ...), até a letra de `team_count`. */
  team: string | null;
}

/**
 * Resumo da rodada mais próxima de uma pelada (Fase 1 do módulo de rodada
 * — ver `backend/docs/rodada-semana.md` e `docs/rodada-semana.md`).
 * `teams_drawn` e `team` ficam fixos em `false`/`null` até a Fase 3
 * (sorteio); `presence` fica fixo em `PENDING` até a Fase 2 (confirmação).
 */
export interface DrawTeamsResult {
  teams_drawn: true;
  team_count: number;
  players: RoundPlayer[];
}

export interface Round {
  id: string;
  date: string;
  start_time: string;
  end_time: string;
  place: string;
  capacity: number;
  confirmed_count: number;
  teams_drawn: boolean;
  /** Fixado na criação da rodada, a partir da config da pelada naquele momento; 2 quando a pelada não tinha `team_count` configurado. */
  team_count: number;
  players: RoundPlayer[];
}

export type LinkRequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface LinkRequest {
  id: string;
  membership_id: string;
  requested_by: { id: string; name: string };
  status: LinkRequestStatus;
  created_at: string;
  resolved_at: string | null;
}
