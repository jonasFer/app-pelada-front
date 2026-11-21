<script setup lang="ts">
import { IonIcon } from '@ionic/vue';
import { star, starHalf, starOutline } from 'ionicons/icons';

const props = withDefaults(
  defineProps<{
    modelValue: number | null;
    readonly?: boolean;
    size?: 'small' | 'medium';
  }>(),
  { readonly: false, size: 'medium' },
);

const emit = defineEmits<{ 'update:modelValue': [value: number | null] }>();

const positions = [0, 1, 2, 3, 4];

function iconFor(position: number): string {
  const value = props.modelValue ?? 0;
  if (value >= position + 1) return star;
  if (value >= position + 0.5) return starHalf;
  return starOutline;
}

function onClick(event: MouseEvent, position: number) {
  if (props.readonly) return;
  const target = event.currentTarget as HTMLElement;
  const { left, width } = target.getBoundingClientRect();
  const fraction = (event.clientX - left) / width;
  const value = position + (fraction < 0.5 ? 0.5 : 1);
  emit('update:modelValue', value);
}

function clear() {
  if (props.readonly) return;
  emit('update:modelValue', null);
}
</script>

<template>
  <div class="star-rating" :class="[size, { readonly }]">
    <span
      v-for="position in positions"
      :key="position"
      class="star"
      :role="readonly ? undefined : 'button'"
      :aria-label="readonly ? undefined : `Avaliar com ${position + 1} estrela(s)`"
      @click="onClick($event, position)"
    >
      <ion-icon :icon="iconFor(position)" />
    </span>
    <span class="value">{{ modelValue !== null ? modelValue.toFixed(1) : 'Sem nota' }}</span>
    <button v-if="!readonly && modelValue !== null" type="button" class="clear" @click="clear">Limpar</button>
  </div>
</template>

<style scoped>
.star-rating {
  display: flex;
  align-items: center;
  gap: 2px;
}
.star {
  display: inline-flex;
  color: #e3a008;
  font-size: 22px;
  cursor: pointer;
  line-height: 1;
}
.star-rating.readonly .star {
  cursor: default;
}
.star-rating.small .star {
  font-size: 16px;
}
.value {
  margin-left: 8px;
  font-size: 13px;
  font-weight: 700;
  color: #68766c;
}
.star-rating.small .value {
  font-size: 11px;
  margin-left: 6px;
}
.clear {
  margin-left: 10px;
  border: 0;
  background: transparent;
  color: #68766c;
  font: inherit;
  font-size: 12px;
  text-decoration: underline;
  cursor: pointer;
  padding: 0;
}
</style>
