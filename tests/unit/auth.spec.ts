import { shallowMount } from '@vue/test-utils';
import { describe, expect, test } from 'vitest';

import AuthPage from '@/views/AuthPage.vue';

describe('AuthPage', () => {
  test('shows login and switches to registration', async () => {
    const wrapper = shallowMount(AuthPage, {
      global: {
        stubs: {
          IonPage: { template: '<div><slot /></div>' },
          IonContent: { template: '<div><slot /></div>' },
        },
      },
    });
    expect(wrapper.text()).toContain('Entre em campo');
    expect(wrapper.text()).toContain('Continuar com Google');

    await wrapper.findAll('[role="tab"]')[1]?.trigger('click');
    expect(wrapper.text()).toContain('Crie sua conta');
    expect(wrapper.text()).toContain('Confirme a senha');
  });
});
