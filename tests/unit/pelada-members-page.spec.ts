import { mount } from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import * as peladasApi from '@/peladas/api';
import type { Member } from '@/peladas/types';
import PeladaMembersPage from '@/peladas/views/PeladaMembersPage.vue';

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

describe('PeladaMembersPage', () => {
  beforeEach(() => {
    vi.spyOn(peladasApi, 'listLinkRequests').mockResolvedValue([]);
    vi.spyOn(peladasApi, 'getPelada').mockResolvedValue({
      id: 'pelada-1',
      name: 'Pelada',
      invite_code: 'ABCD1234',
      schedule: null,
      capacity: null,
      team_count: null,
      players_per_team: null,
      team_assignment_mode: 'DRAW',
      created_at: '2026-01-01',
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test('reloads the members table when the page re-enters (onIonViewWillEnter)', async () => {
    const listMembers = vi
      .spyOn(peladasApi, 'listMembers')
      .mockResolvedValueOnce([member({ name: 'João' })])
      .mockResolvedValueOnce([member({ name: 'João (editado)' })]);

    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/', component: { template: '<div />' } }],
    });
    const wrapper = mount(PeladaMembersPage, {
      props: { id: 'pelada-1' },
      global: { plugins: [router], stubs: { teleport: true } },
    });
    const willEnterHooks = (wrapper.vm as unknown as { onIonViewWillEnter?: (() => void)[] }).onIonViewWillEnter;
    expect(willEnterHooks?.length).toBeGreaterThan(0);
    willEnterHooks?.forEach((hook) => hook());
    await flushPromises();

    expect(wrapper.text()).toContain('João');
    expect(listMembers).toHaveBeenCalledTimes(1);

    // Simula o IonRouterOutlet disparando onIonViewWillEnter ao voltar da
    // ficha do jogador para esta página mantida em cache, sem remontar o
    // componente (por isso onMounted sozinho não é suficiente).
    willEnterHooks?.forEach((hook) => hook());
    await flushPromises();

    expect(listMembers).toHaveBeenCalledTimes(2);
    expect(wrapper.text()).toContain('João (editado)');
  });
});

function flushPromises() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}
