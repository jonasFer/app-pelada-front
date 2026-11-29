import { describe, expect, test } from 'vitest';

import { invitePath, safeInviteRedirect } from '@/peladas/invite-route';

describe('invite routing', () => {
  test('normalizes the invite code and allows only an internal invite redirect', () => {
    expect(invitePath(' wxzh4gbs ')).toBe('/convite/WXZH4GBS');
    expect(safeInviteRedirect('/convite/WXZH4GBS')).toBe('/convite/WXZH4GBS');
    expect(safeInviteRedirect('//evil.example/convite/WXZH4GBS')).toBeNull();
    expect(safeInviteRedirect('https://evil.example/convite/WXZH4GBS')).toBeNull();
    expect(safeInviteRedirect(['/convite/WXZH4GBS'])).toBeNull();
  });
});
