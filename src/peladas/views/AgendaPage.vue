<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { IonButton, IonCard, IonCardContent, IonIcon, IonSpinner, IonToast, onIonViewWillEnter } from '@ionic/vue';
import {
  calendarOutline,
  checkmarkOutline,
  chevronForwardOutline,
  closeOutline,
  locationOutline,
} from 'ionicons/icons';

import AppShell from '../../shared/components/AppShell.vue';
import * as peladasApi from '../api';
import { formatScheduleTime, nextOccurrence } from '../schedule';
import type { Pelada } from '../types';

const router = useRouter();

const peladas = ref<Pelada[]>([]);
const isLoading = ref(true);
const toastMessage = ref('');
const toastOpen = ref(false);

function notify(message: string) {
  toastMessage.value = message;
  toastOpen.value = true;
}

const scheduled = computed(() =>
  peladas.value
    .filter((pelada) => pelada.schedule !== null)
    .map((pelada) => ({ pelada, next: nextOccurrence(pelada.schedule!) }))
    .sort((a, b) => a.next.getTime() - b.next.getTime()),
);

const unscheduled = computed(() => peladas.value.filter((pelada) => pelada.schedule === null));

/**
 * Apenas visual por enquanto: marca a escolha na tela, sem enviar nada para
 * a API. A confirmação de presença de fato ainda não foi implementada.
 */
const presenceChoice = ref<Record<string, 'yes' | 'no'>>({});

function setPresence(peladaId: string, choice: 'yes' | 'no') {
  presenceChoice.value = { ...presenceChoice.value, [peladaId]: choice };
}

const dateFormatter = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' });

function formatNextDate(date: Date): string {
  const label = dateFormatter.format(date);
  return label.charAt(0).toUpperCase() + label.slice(1);
}

async function loadPeladas() {
  isLoading.value = true;
  try {
    peladas.value = await peladasApi.listPeladas();
  } catch {
    notify('Não foi possível carregar a agenda.');
  } finally {
    isLoading.value = false;
  }
}

function goToSchedule(peladaId: string) {
  router.push({ name: 'PeladaSchedule', params: { id: peladaId } });
}

function goToRound(peladaId: string) {
  router.push({ name: 'PeladaRound', params: { id: peladaId } });
}

onIonViewWillEnter(loadPeladas);
</script>

<template>
  <app-shell>
    <header class="page-heading">
      <div>
        <span class="eyebrow">AGENDA</span>
        <h1>Próximas peladas</h1>
        <p>Dia, horário e local de cada pelada, calculados a partir da recorrência semanal cadastrada.</p>
      </div>
    </header>

    <ion-spinner v-if="isLoading" />

    <template v-else>
      <ion-card v-if="scheduled.length === 0 && unscheduled.length === 0" class="feature-card">
        <ion-card-content>
          <p>Você ainda não participa de nenhuma pelada.</p>
        </ion-card-content>
      </ion-card>

      <div class="schedule-list">
        <ion-card
          v-for="item in scheduled"
          :key="item.pelada.id"
          class="feature-card schedule-card"
          button
          @click="goToRound(item.pelada.id)"
        >
          <ion-card-content>
            <div class="section-kicker"><ion-icon :icon="calendarOutline" /> {{ formatNextDate(item.next) }}</div>
            <h2>{{ item.pelada.name }}</h2>
            <p class="schedule-summary">
              {{ formatScheduleTime(item.pelada.schedule!) }} ·
              <span class="place" :title="item.pelada.schedule!.place">{{ item.pelada.schedule!.place }}</span>
            </p>
            <ion-icon class="chevron" :icon="chevronForwardOutline" />

            <div class="card-bottom" @click.stop>
              <span class="rsvp-label">Confirme sua presença</span>
              <div class="rsvp">
                <button
                  type="button"
                  class="rsvp-yes"
                  :class="{ active: presenceChoice[item.pelada.id] === 'yes' }"
                  @click="setPresence(item.pelada.id, 'yes')"
                >
                  <ion-icon :icon="checkmarkOutline" /> Vou
                </button>
                <button
                  type="button"
                  class="rsvp-no"
                  :class="{ active: presenceChoice[item.pelada.id] === 'no' }"
                  @click="setPresence(item.pelada.id, 'no')"
                >
                  <ion-icon :icon="closeOutline" /> Não vou
                </button>
              </div>
            </div>
          </ion-card-content>
        </ion-card>
      </div>

      <ion-card v-if="unscheduled.length > 0" class="feature-card">
        <ion-card-content>
          <div class="section-kicker"><ion-icon :icon="locationOutline" /> SEM AGENDA DEFINIDA</div>
          <ul class="unscheduled-list">
            <li v-for="pelada in unscheduled" :key="pelada.id">
              <span>{{ pelada.name }}</span>
              <ion-button fill="clear" size="small" @click="goToSchedule(pelada.id)">Definir agenda</ion-button>
            </li>
          </ul>
        </ion-card-content>
      </ion-card>
    </template>

    <template #overlays>
      <ion-toast :is-open="toastOpen" :message="toastMessage" :duration="3500" @didDismiss="toastOpen = false" />
    </template>
  </app-shell>
</template>

<style scoped>
.schedule-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-bottom: 18px;
}
.schedule-card {
  cursor: pointer;
  position: relative;
}
.schedule-summary {
  display: flex;
  align-items: baseline;
  gap: 4px;
  color: #44524a;
  min-width: 0;
}
.schedule-summary .place {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  cursor: default;
}
.chevron {
  position: absolute;
  top: 24px;
  right: 20px;
  color: #68766c;
}
.card-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px solid #ecefe9;
  flex-wrap: wrap;
  cursor: default;
}
.rsvp-label {
  font-size: 12px;
  color: #68766c;
}
.rsvp {
  display: inline-flex;
  border: 1px solid #dce5d9;
  border-radius: 9px;
  overflow: hidden;
}
.rsvp button {
  appearance: none;
  border: 0;
  background: #fff;
  color: #68766c;
  font: inherit;
  font-weight: 650;
  font-size: 12px;
  padding: 7px 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 5px;
}
.rsvp button ion-icon {
  font-size: 14px;
}
.rsvp-yes {
  border-right: 1px solid #dce5d9;
}
.rsvp-yes.active {
  background: #17633a;
  color: #fff;
}
.rsvp-no.active {
  background: #c74b3f;
  color: #fff;
}
.unscheduled-list {
  list-style: none;
  margin: 0;
  padding: 0;
}
.unscheduled-list li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  border-top: 1px solid #ecefe9;
}
.unscheduled-list li:first-child {
  border-top: 0;
}
</style>
