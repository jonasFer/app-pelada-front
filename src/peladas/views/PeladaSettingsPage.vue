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
import { arrowBackOutline, peopleOutline, settingsOutline } from 'ionicons/icons';

import AppShell from '../../shared/components/AppShell.vue';
import { ApiError } from '../../shared/http-errors';
import * as peladasApi from '../api';
import type { Pelada, TeamAssignmentMode } from '../types';

const props = defineProps<{ id: string }>();
const router = useRouter();

const pelada = ref<Pelada | null>(null);
const isLoading = ref(true);
const isSubmitting = ref(false);
const isSubmittingTeams = ref(false);

const name = ref('');
const teamCount = ref<number | null>(null);
const playersPerTeam = ref<number | null>(null);
const teamAssignmentMode = ref<TeamAssignmentMode>('DRAW');

const toastMessage = ref('');
const toastOpen = ref(false);

function notify(message: string) {
  toastMessage.value = message;
  toastOpen.value = true;
}

function applyPelada(updated: Pelada) {
  pelada.value = updated;
  name.value = updated.name;
  teamCount.value = updated.team_count;
  playersPerTeam.value = updated.players_per_team;
  teamAssignmentMode.value = updated.team_assignment_mode;
}

async function loadPelada() {
  isLoading.value = true;
  try {
    applyPelada(await peladasApi.getPelada(props.id));
  } catch {
    notify('Não foi possível carregar os dados da pelada.');
  } finally {
    isLoading.value = false;
  }
}

async function saveName() {
  const trimmedName = name.value.trim();
  if (!trimmedName) return notify('Informe um nome para a pelada.');

  isSubmitting.value = true;
  try {
    applyPelada(await peladasApi.updatePeladaName(props.id, trimmedName));
    notify('Dados salvos.');
  } catch {
    notify('Não foi possível salvar. Tente novamente.');
  } finally {
    isSubmitting.value = false;
  }
}

async function saveTeamsConfig() {
  if (teamCount.value !== null && teamCount.value < 2) {
    return notify('A quantidade de times precisa ser pelo menos 2.');
  }
  if (playersPerTeam.value !== null && playersPerTeam.value < 1) {
    return notify('A quantidade de jogadores por time precisa ser maior que zero.');
  }

  isSubmittingTeams.value = true;
  try {
    applyPelada(
      await peladasApi.updatePeladaTeamsConfig(props.id, {
        team_count: teamCount.value ?? undefined,
        players_per_team: playersPerTeam.value ?? undefined,
        team_assignment_mode: teamAssignmentMode.value,
      }),
    );
    notify('Configuração de times salva.');
  } catch (error) {
    if (error instanceof ApiError && error.status === 422) {
      notify('Confira a quantidade de times e o modo escolhido.');
    } else {
      notify('Não foi possível salvar. Tente novamente.');
    }
  } finally {
    isSubmittingTeams.value = false;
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
        <span class="eyebrow">CONFIGURAÇÕES</span>
        <h1>{{ pelada?.name ?? 'Pelada' }}</h1>
        <p>Nome e informações gerais da pelada.</p>
      </div>
    </header>

    <ion-spinner v-if="isLoading" />

    <ion-card v-else class="feature-card">
      <ion-card-content>
        <div class="section-kicker"><ion-icon :icon="settingsOutline" /> DADOS GERAIS</div>
        <h2>Nome da pelada</h2>
        <form novalidate @submit.prevent="saveName">
          <div class="field">
            <label for="pelada-name">Nome</label>
            <ion-input id="pelada-name" v-model="name" fill="outline" placeholder="Pelada dos Amigos" />
          </div>
          <div class="form-actions">
            <ion-button type="submit" class="form-action" :disabled="isSubmitting">Salvar</ion-button>
          </div>
        </form>
      </ion-card-content>
    </ion-card>

    <ion-card v-if="!isLoading" class="feature-card">
      <ion-card-content>
        <div class="section-kicker"><ion-icon :icon="peopleOutline" /> SORTEIO</div>
        <h2>Configuração de times</h2>
        <form novalidate @submit.prevent="saveTeamsConfig">
          <div class="field-row">
            <div class="field">
              <label for="pelada-team-count">Quantidade de times</label>
              <ion-input
                id="pelada-team-count"
                v-model.number="teamCount"
                type="number"
                min="2"
                fill="outline"
                placeholder="2"
              />
            </div>
            <div class="field">
              <label for="pelada-players-per-team">Jogadores por time</label>
              <ion-input
                id="pelada-players-per-team"
                v-model.number="playersPerTeam"
                type="number"
                min="1"
                fill="outline"
                placeholder="9"
              />
            </div>
          </div>
          <div class="field">
            <label for="pelada-assignment-mode">Como os times são montados</label>
            <ion-select id="pelada-assignment-mode" v-model="teamAssignmentMode" fill="outline">
              <ion-select-option value="DRAW">Sorteio balanceado</ion-select-option>
              <ion-select-option value="ARRIVAL_ORDER">Ordem de chegada (check-in no dia)</ion-select-option>
            </ion-select>
          </div>
          <p v-if="teamAssignmentMode === 'ARRIVAL_ORDER'" class="hint">
            Esse modo ainda não monta os times automaticamente no app — a tela de montagem manual pelo administrador
            chega numa próxima entrega. Por ora, só a configuração é salva.
          </p>
          <p v-if="teamCount && playersPerTeam" class="hint">
            Com esses valores, as vagas da pelada passam a ser calculadas automaticamente:
            {{ teamCount * playersPerTeam }} no total.
          </p>
          <div class="form-actions">
            <ion-button type="submit" class="form-action" :disabled="isSubmittingTeams">Salvar</ion-button>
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
.hint {
  color: #68766c;
  font-size: 12px;
  margin: 0 0 15px;
  line-height: 1.5;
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
