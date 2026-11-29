import { describe, expect, test } from 'vitest';

import { isAdminMembership, resolveSelfMembership } from '@/peladas/membership';
import type { Member } from '@/peladas/types';

function member(overrides: Partial<Member> = {}): Member {
  return {
    id: '1',
    user_id: null,
    name: 'João',
    phone: null,
    email: null,
    role: 'PLAYER',
    preferred_positions: [],
    skill_rating: null,
    is_monthly_member: false,
    status: 'ACTIVE',
    created_at: '2026-01-01',
    ...overrides,
  };
}

describe('resolveSelfMembership', () => {
  test('finds the membership whose user_id matches the current user', () => {
    const members = [
      member({ id: 'm1', user_id: 'u1', role: 'PLAYER' }),
      member({ id: 'm2', user_id: 'u2', role: 'ADMIN' }),
    ];

    expect(resolveSelfMembership(members, 'u2')).toEqual({ membershipId: 'm2', role: 'ADMIN' });
  });

  test('returns nulls when no membership matches (e.g. member without account)', () => {
    const members = [member({ id: 'm1', user_id: null, role: 'PLAYER' })];

    expect(resolveSelfMembership(members, 'u1')).toEqual({ membershipId: null, role: null });
  });

  test('returns nulls when currentUserId is null', () => {
    const members = [member({ id: 'm1', user_id: 'u1', role: 'ADMIN' })];

    expect(resolveSelfMembership(members, null)).toEqual({ membershipId: null, role: null });
  });
});

describe('isAdminMembership', () => {
  test('is true only for the ADMIN role', () => {
    expect(isAdminMembership({ membershipId: 'm1', role: 'ADMIN' })).toBe(true);
    expect(isAdminMembership({ membershipId: 'm1', role: 'PLAYER' })).toBe(false);
    expect(isAdminMembership({ membershipId: null, role: null })).toBe(false);
  });
});
