<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonIcon,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonToast,
  onIonViewWillEnter,
} from '@ionic/vue';
import { arrowBackOutline, calendarOutline } from 'ionicons/icons';

import AppShell from '../../shared/components/AppShell.vue';
import * as peladasApi from '../api';
import { WEEKDAYS, weekdayLabel } from '../schedule';
import type { Pelada, Weekday } from '../types';

const props = defineProps<{ id: string }>();
const router = useRouter();

const pelada = ref<Pelada | null>(null);
const isLoading = ref(true);
const isSubmitting = ref(false);

const weekday = ref<Weekday | null>(null);
const startTime = ref('');
const endTime = ref('');
const place = ref('');

const toastMessage = ref('');
const toastOpen = ref(false);

function notify(message: string) {
  toastMessage.value = message;
  toastOpen.value = true;
}

async function loadPelada() {
  isLoading.value = true;
  try {
    pelada.value = await peladasApi.getPelada(props.id);
    const schedule = pelada.value.schedule;
    weekday.value = schedule?.weekday ?? null;
    startTime.value = schedule?.start_time ?? '';
    endTime.value = schedule?.end_time ?? '';
    place.value = schedule?.place ?? '';
  } catch {
    notify('Não foi possível carregar a agenda da pelada.');
  } finally {
    isLoading.value = false;
  }
}

async function saveSchedule() {
  if (!weekday.value || !startTime.value || !endTime.value || !place.value.trim()) {
    return notify('Preencha dia, horário de início, horário de fim e local.');
  }
  if (endTime.value <= startTime.value) {
    return notify('O horário de fim precisa ser depois do horário de início.');
  }

  isSubmitting.value = true;
  try {
    pelada.value = await peladasApi.updatePeladaSchedule(props.id, {
      weekday: weekday.value,
      start_time: startTime.value,
      end_time: endTime.value,
      place: place.value.trim(),
    });
    notify('Agenda salva.');
  } catch {
    notify('Não foi possível salvar a agenda. Tente novamente.');
  } finally {
    isSubmitting.value = false;
  }
}

async function clearSchedule() {
  isSubmitting.value = true;
  try {
    pelada.value = await peladasApi.updatePeladaSchedule(props.id, null);
    weekday.value = null;
    startTime.value = '';
    endTime.value = '';
    place.value = '';
    notify('Agenda removida.');
  } catch {
    notify('Não foi possível remover a agenda. Tente novamente.');
  } finally {
    isSubmitting.value = false;
  }
}

onIonViewWillEnter(loadPelada);
</script>

<template>
  <app-shell>
    <header class="page-heading">
      <div>
        <button class="back-link" type="button" @click="router.push({ name: 'PeladaMembers', params: { id } })">
          <ion-icon :icon="arrowBackOutline" /> Jogadores
        </button>
        <span class="eyebrow">AGENDA</span>
        <h1>{{ pelada?.name ?? 'Pelada' }}</h1>
        <p>Dia da semana, horário e local em que a pelada acontece toda semana.</p>
      </div>
    </header>

    <ion-spinner v-if="isLoading" />

    <ion-card v-else class="feature-card">
      <ion-card-content>
        <div class="section-kicker"><ion-icon :icon="calendarOutline" /> RECORRÊNCIA SEMANAL</div>
        <h2>Dia, horário e local</h2>
        <form novalidate @submit.prevent="saveSchedule">
          <div class="field">
            <label for="schedule-weekday">Dia da semana</label>
            <ion-select id="schedule-weekday" v-model="weekday" fill="outline" placeholder="Selecione o dia">
              <ion-select-option v-for="day in WEEKDAYS" :key="day" :value="day">{{ weekdayLabel(day) }}</ion-select-option>
            </ion-select>
          </div>
          <div class="field-row">
            <div class="field">
              <label for="schedule-start">Horário de início</label>
              <ion-input id="schedule-start" v-model="startTime" type="time" fill="outline" />
            </div>
            <div class="field">
              <label for="schedule-end">Horário de fim</label>
              <ion-input id="schedule-end" v-model="endTime" type="time" fill="outline" />
            </div>
          </div>
          <div class="field">
            <label for="schedule-place">Local</label>
            <ion-input id="schedule-place" v-model="place" fill="outline" placeholder="Quadra da Orla" />
          </div>
          <div class="form-actions">
            <ion-button type="submit" class="form-action" :disabled="isSubmitting">Salvar agenda</ion-button>
            <ion-button
              v-if="pelada?.schedule"
              fill="outline"
              color="medium"
              :disabled="isSubmitting"
              @click="clearSchedule"
            >
              Remover agenda
            </ion-button>
          </div>
        </form>
      </ion-card-content>
    </ion-card>

    <template #overlays>
      <ion-toast :is-open="toastOpen" :message="toastMessage" :duration="3500" @didDismiss="toastOpen = false" />
    </template>
  </app-shell>
</template>

<style scoped>
.back-link {
  display: flex;
  width: fit-content;
  align-items: center;
  gap: 6px;
  border: 0;
  background: transparent;
  color: #68766c;
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  padding: 0;
  margin-bottom: 10px;
  cursor: pointer;
}
.back-link:hover {
  color: #17633a;
}
.field {
  margin-bottom: 15px;
}
.field label {
  display: block;
  font-size: 13px;
  font-weight: 700;
  color: #19251d;
  margin-bottom: 7px;
}
.field ion-input,
.field ion-select {
  --background: #fff;
  --border-color: #dce5d9;
  --border-radius: 10px;
  --padding-start: 14px;
  --padding-end: 14px;
  --color: #19251d;
  min-height: 48px;
}
.field-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
}
.form-actions {
  display: flex;
  gap: 10px;
  margin-top: 4px;
}
.form-action {
  --border-radius: 10px;
  font-weight: 700;
  text-transform: none;
  letter-spacing: 0;
}
@media (max-width: 480px) {
  .field-row {
    grid-template-columns: 1fr;
  }
}
</style>
