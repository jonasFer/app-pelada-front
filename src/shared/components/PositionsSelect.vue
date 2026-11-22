<script setup lang="ts">
import { IonCheckbox } from '@ionic/vue';

import { PREFERRED_POSITIONS } from '../../peladas/positions';

const props = defineProps<{ modelValue: string[]; readonly?: boolean }>();
const emit = defineEmits<{ 'update:modelValue': [value: string[]] }>();

function toggle(position: string) {
  if (props.readonly) return;
  const next = props.modelValue.includes(position)
    ? props.modelValue.filter((p) => p !== position)
    : [...props.modelValue, position];
  emit('update:modelValue', next);
}
</script>

<template>
  <ul class="positions-select" :class="{ readonly }">
    <li v-for="position in PREFERRED_POSITIONS" :key="position">
      <ion-checkbox
        :checked="modelValue.includes(position)"
        :disabled="readonly"
        label-placement="end"
        justify="start"
        @ion-change="toggle(position)"
        >{{ position }}</ion-checkbox
      >
    </li>
  </ul>
</template>

<style scoped>
.positions-select {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 6px 12px;
  list-style: none;
  margin: 0;
  padding: 0;
}
.positions-select ion-checkbox {
  --size: 18px;
  font-size: 13px;
  color: #19251d;
}
.positions-select.readonly ion-checkbox {
  opacity: 0.8;
}
@media (max-width: 480px) {
  .positions-select {
    grid-template-columns: 1fr;
  }
}
</style>
