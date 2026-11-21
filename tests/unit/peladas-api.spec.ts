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
      jsonResponse(201, { id: '1', name: 'Pelada dos Amigos', invite_code: 'WXZH4GBS', created_at: '2026-01-01' }),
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
        candidates: [{ id: '1', pelada_id: '2', name: 'João', phone: null, email: null, preferred_position: null }],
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
});
