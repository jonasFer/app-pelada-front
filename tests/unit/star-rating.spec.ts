import { mount } from '@vue/test-utils';
import { describe, expect, test, vi } from 'vitest';

import StarRating from '@/shared/components/StarRating.vue';

function clickStar(wrapper: ReturnType<typeof mount>, index: number, fraction: number) {
  const star = wrapper.findAll('.star')[index]!;
  vi.spyOn(star.element, 'getBoundingClientRect').mockReturnValue({
    left: 0,
    width: 100,
    right: 100,
    top: 0,
    bottom: 20,
    height: 20,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  });
  return star.trigger('click', { clientX: fraction * 100 });
}

describe('StarRating', () => {
  test('clicking the left half of a star sets a .5 value', async () => {
    const wrapper = mount(StarRating, { props: { modelValue: null } });
    await clickStar(wrapper, 2, 0.2);
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([2.5]);
  });

  test('clicking the right half of a star sets a whole value', async () => {
    const wrapper = mount(StarRating, { props: { modelValue: null } });
    await clickStar(wrapper, 2, 0.8);
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([3]);
  });

  test('shows "Sem nota" when the value is null', () => {
    const wrapper = mount(StarRating, { props: { modelValue: null } });
    expect(wrapper.text()).toContain('Sem nota');
  });

  test('clicking does nothing in readonly mode', async () => {
    const wrapper = mount(StarRating, { props: { modelValue: 2, readonly: true } });
    await clickStar(wrapper, 3, 0.8);
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });

  test('"Limpar" clears the rating to null', async () => {
    const wrapper = mount(StarRating, { props: { modelValue: 3 } });
    await wrapper.find('.clear').trigger('click');
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([null]);
  });
});
