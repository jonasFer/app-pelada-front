import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import * as peladasApi from '@/peladas/api';
import { ApiError } from '@/shared/http-errors';
import { token } from '@/shared/session';

function jsonResponse(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status });
}

describe('peladas api', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
    token.value = 'fake-jwt';
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    token.value = null;
  });

  test('sends the Authorization header with the session token', async () => {
    vi.mocked(fetch).mockResolvedValue(jsonResponse(200, []));

    await peladasApi.listPeladas();

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/peladas'),
      expect.objectContaining({ headers: expect.objectContaining({ Authorization: 'Bearer fake-jwt' }) }),
    );
  });

  test('createPelada returns the created pelada with its invite code', async () => {
    vi.mocked(fetch).mockResolvedValue(
      jsonResponse(201, {
        id: '1',
        name: 'Pelada dos Amigos',
        invite_code: 'WXZH4GBS',
        schedule: null,
        created_at: '2026-01-01',
      }),
    );

    const pelada = await peladasApi.createPelada('Pelada dos Amigos');

    expect(pelada.invite_code).toBe('WXZH4GBS');
  });

  test('addMember throws ApiError with violations on 422', async () => {
    vi.mocked(fetch).mockResolvedValue(
      jsonResponse(422, {
        detail: 'name: This value should not be blank.',
        violations: [{ propertyPath: 'name', title: 'This value should not be blank.' }],
      }),
    );

    await expect(peladasApi.addMember('pelada-1', { name: '' })).rejects.toSatisfy(
      (error: unknown) => error instanceof ApiError && error.status === 422,
    );
  });

  test('joinPelada resolves with status "joined" on direct match', async () => {
    vi.mocked(fetch).mockResolvedValue(
      jsonResponse(201, { status: 'joined', membership: { id: '1', pelada_id: '2', name: 'A', role: 'PLAYER' } }),
    );

    const result = await peladasApi.joinPelada('WXZH4GBS');

    expect(result.status).toBe('joined');
  });

  test('joinPelada resolves with candidates when a prior registration matches', async () => {
    vi.mocked(fetch).mockResolvedValue(
      jsonResponse(200, {
        status: 'candidates_found',
        candidates: [{ id: '1', pelada_id: '2', name: 'João', phone: null, email: null, preferred_positions: [] }],
      }),
    );

    const result = await peladasApi.joinPelada('WXZH4GBS');

    expect(result.status).toBe('candidates_found');
    if (result.status === 'candidates_found') {
      expect(result.candidates[0]?.pelada_id).toBe('2');
    }
  });

  test('joinPelada throws ApiError on unknown invite code (404)', async () => {
    vi.mocked(fetch).mockResolvedValue(new Response(null, { status: 404 }));

    await expect(peladasApi.joinPelada('INVALIDO')).rejects.toMatchObject({ status: 404 });
  });

  test('updatePeladaSchedule sends the schedule payload and returns the updated pelada', async () => {
    const schedule = { weekday: 'THU', start_time: '19:00', end_time: '21:00', place: 'Quadra da Orla' } as const;
    vi.mocked(fetch).mockResolvedValue(
      jsonResponse(200, {
        id: '1',
        name: 'Pelada dos Amigos',
        invite_code: 'WXZH4GBS',
        schedule,
        created_at: '2026-01-01',
      }),
    );

    const pelada = await peladasApi.updatePeladaSchedule('1', schedule);

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/peladas/1'),
      expect.objectContaining({ method: 'PATCH', body: JSON.stringify({ schedule }) }),
    );
    expect(pelada.schedule).toEqual(schedule);
  });

  test('updatePeladaSchedule sends null to clear the schedule', async () => {
    vi.mocked(fetch).mockResolvedValue(
      jsonResponse(200, {
        id: '1',
        name: 'Pelada dos Amigos',
        invite_code: 'WXZH4GBS',
        schedule: null,
        created_at: '2026-01-01',
      }),
    );

    await peladasApi.updatePeladaSchedule('1', null);

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/peladas/1'),
      expect.objectContaining({ method: 'PATCH', body: JSON.stringify({ schedule: null }) }),
    );
  });

  test('updatePeladaName sends the name payload and returns the updated pelada', async () => {
    vi.mocked(fetch).mockResolvedValue(
      jsonResponse(200, {
        id: '1',
        name: 'Novo nome',
        invite_code: 'WXZH4GBS',
        schedule: null,
        created_at: '2026-01-01',
      }),
    );

    const pelada = await peladasApi.updatePeladaName('1', 'Novo nome');

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/peladas/1'),
      expect.objectContaining({ method: 'PATCH', body: JSON.stringify({ name: 'Novo nome' }) }),
    );
    expect(pelada.name).toBe('Novo nome');
  });

  test('updatePeladaTeamsConfig sends only the provided fields', async () => {
    vi.mocked(fetch).mockResolvedValue(
      jsonResponse(200, {
        id: '1',
        name: 'Pelada dos Amigos',
        invite_code: 'WXZH4GBS',
        schedule: null,
        capacity: 18,
        team_count: 2,
        players_per_team: 9,
        team_assignment_mode: 'DRAW',
        created_at: '2026-01-01',
      }),
    );

    const pelada = await peladasApi.updatePeladaTeamsConfig('1', { team_count: 2, players_per_team: 9 });

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/peladas/1'),
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify({ team_count: 2, players_per_team: 9 }),
      }),
    );
    expect(pelada.capacity).toBe(18);
    expect(pelada.team_assignment_mode).toBe('DRAW');
  });

  test('updatePeladaTeamsConfig throws ApiError on an invalid team_count (422)', async () => {
    vi.mocked(fetch).mockResolvedValue(jsonResponse(422, { message: 'team_count must be at least 2.' }));

    await expect(peladasApi.updatePeladaTeamsConfig('1', { team_count: 1 })).rejects.toMatchObject({ status: 422 });
  });

  test('approveLinkRequest returns the approved request', async () => {
    vi.mocked(fetch).mockResolvedValue(
      jsonResponse(200, {
        id: '1',
        membership_id: '2',
        requested_by: { id: '3', name: 'João' },
        status: 'APPROVED',
        created_at: '2026-01-01',
        resolved_at: '2026-01-02',
      }),
    );

    const result = await peladasApi.approveLinkRequest('pelada-1', 'request-1');

    expect(result.status).toBe('APPROVED');
  });

  test('getRoundSummary returns the nearest round with players', async () => {
    const round = {
      id: 'round-1',
      date: '2026-11-26',
      start_time: '19:00',
      end_time: '21:00',
      place: 'Quadra da Orla',
      capacity: 18,
      confirmed_count: 2,
      teams_drawn: false,
      team_count: 2,
      players: [
        { id: '1', name: 'Rafael Fernandes', presence: 'PENDING', team: null },
        { id: '2', name: 'João Silva', presence: 'PENDING', team: null },
      ],
    };
    vi.mocked(fetch).mockResolvedValue(jsonResponse(200, round));

    const result = await peladasApi.getRoundSummary('1');

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/peladas/1/rodada-atual'),
      expect.objectContaining({ method: 'GET' }),
    );
    expect(result).toEqual(round);
  });

  test('getRoundSummary throws ApiError when the pelada has no schedule (404)', async () => {
    vi.mocked(fetch).mockResolvedValue(new Response(null, { status: 404 }));

    await expect(peladasApi.getRoundSummary('1')).rejects.toMatchObject({ status: 404 });
  });

  test('updateRoundPresence sends the status payload and returns the updated player', async () => {
    vi.mocked(fetch).mockResolvedValue(
      jsonResponse(200, { id: 'membership-1', name: 'Rafael Fernandes', presence: 'CONFIRMED', team: null }),
    );

    const player = await peladasApi.updateRoundPresence('round-1', 'membership-1', 'CONFIRMED');

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/rodadas/round-1/presencas/membership-1'),
      expect.objectContaining({ method: 'PATCH', body: JSON.stringify({ status: 'CONFIRMED' }) }),
    );
    expect(player.presence).toBe('CONFIRMED');
  });

  test('updateRoundPresence throws ApiError when the user has no permission (403)', async () => {
    vi.mocked(fetch).mockResolvedValue(new Response(null, { status: 403 }));

    await expect(peladasApi.updateRoundPresence('round-1', 'membership-1', 'CONFIRMED')).rejects.toMatchObject({
      status: 403,
    });
  });

  test('drawRoundTeams posts without a body and returns the drawn teams', async () => {
    vi.mocked(fetch).mockResolvedValue(
      jsonResponse(200, {
        teams_drawn: true,
        team_count: 2,
        players: [
          { id: '1', name: 'Rafael Fernandes', presence: 'CONFIRMED', team: 'A' },
          { id: '2', name: 'João Silva', presence: 'CONFIRMED', team: 'B' },
        ],
      }),
    );

    const result = await peladasApi.drawRoundTeams('round-1');

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/rodadas/round-1/sorteio'),
      expect.objectContaining({ method: 'POST', body: undefined }),
    );
    expect(result.teams_drawn).toBe(true);
    expect(result.team_count).toBe(2);
    expect(result.players[0]?.team).toBe('A');
  });

  test('drawRoundTeams distributes players into team_count groups beyond A/B', async () => {
    vi.mocked(fetch).mockResolvedValue(
      jsonResponse(200, {
        teams_drawn: true,
        team_count: 3,
        players: [
          { id: '1', name: 'Rafael Fernandes', presence: 'CONFIRMED', team: 'A' },
          { id: '2', name: 'João Silva', presence: 'CONFIRMED', team: 'B' },
          { id: '3', name: 'Marcos Costa', presence: 'CONFIRMED', team: 'C' },
        ],
      }),
    );

    const result = await peladasApi.drawRoundTeams('round-1');

    expect(result.team_count).toBe(3);
    expect(result.players.map((player) => player.team)).toEqual(['A', 'B', 'C']);
  });

  test('drawRoundTeams throws ApiError when the user is not an admin (403)', async () => {
    vi.mocked(fetch).mockResolvedValue(new Response(null, { status: 403 }));

    await expect(peladasApi.drawRoundTeams('round-1')).rejects.toMatchObject({ status: 403 });
  });
});
