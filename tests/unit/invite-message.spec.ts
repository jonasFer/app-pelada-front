import { describe, expect, test } from 'vitest';

import { buildInviteMessage } from '@/peladas/invite-message';
import type { Pelada } from '@/peladas/types';

function pelada(overrides: Partial<Pelada> = {}): Pelada {
  return { id: '1', name: 'Pelada dos Amigos', invite_code: 'WXZH4GBS', created_at: '2026-01-01', ...overrides };
}

describe('buildInviteMessage', () => {
  test('includes the pelada name and invite code', () => {
    const message = buildInviteMessage(pelada(), 'https://app.example.com');

    expect(message).toContain('Pelada dos Amigos');
    expect(message).toContain('WXZH4GBS');
    expect(message).toContain('https://app.example.com/convite/WXZH4GBS');
  });
});
