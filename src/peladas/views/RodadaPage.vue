<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import {
  IonBadge,
  IonButton,
  IonCard,
  IonCardContent,
  IonIcon,
  IonSpinner,
  IonToast,
  onIonViewWillEnter,
} from '@ionic/vue';
import {
  arrowBackOutline,
  calendarOutline,
  checkmarkOutline,
  closeOutline,
  peopleOutline,
  shuffleOutline,
} from 'ionicons/icons';

import AppShell from '../../shared/components/AppShell.vue';
import { ApiError } from '../../shared/http-errors';
import { initialsFor } from '../../shared/utils/initials';
import * as peladasApi from '../api';
import { usePeladaRole } from '../composables/usePeladaRole';
import type { PresenceStatus, Round, RoundPlayer } from '../types';

const props = defineProps<{ id: string }>();
const router = useRouter();
const { isAdmin, membershipId: selfMembershipId, load: loadRole } = usePeladaRole(props.id);

const round = ref<Round | null>(null);
const isLoading = ref(true);
const errorMessage = ref('');
const updatingPlayerId = ref<string | null>(null);
const isDrawing = ref(false);
const toastMessage = ref('');
const toastOpen = ref(false);

function notify(message: string) {
  toastMessage.value = message;
  toastOpen.value = true;
}

const presenceLabel: Record<PresenceStatus, string> = {
  CONFIRMED: 'Confirmado',
  DECLINED: 'Não vai',
  PENDING: 'Aguardando',
};

const dateFormatter = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' });

function formatRoundDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  const label = dateFormatter.format(new Date(year, month - 1, day));
  return label.charAt(0).toUpperCase() + label.slice(1);
}

const teamColors = ['#1f6fb2', '#b2621f', '#5b8c3e', '#8e44ad', '#c0392b', '#17633a'];

function teamColor(index: number): string {
  return teamColors[index % teamColors.length] ?? '#68766c';
}

interface TeamGroup {
  letter: string;
  color: string;
  players: RoundPlayer[];
}

const teams = computed<TeamGroup[]>(() => {
  if (!round.value) return [];
  return Array.from({ length: round.value.team_count }, (_, index) => {
    const letter = String.fromCharCode(65 + index);
    return {
      letter,
      color: teamColor(index),
      players: round.value!.players.filter((player) => player.team === letter),
    };
  });
});

function canEditPresence(player: RoundPlayer): boolean {
  return isAdmin.value || player.id === selfMembershipId.value;
}

async function loadRound() {
  isLoading.value = true;
  errorMessage.value = '';
  try {
    round.value = await peladasApi.getRoundSummary(props.id);
    await loadRole();
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      errorMessage.value = 'Esta pelada ainda não tem agenda definida.';
    } else if (error instanceof ApiError && error.status === 403) {
      errorMessage.value = 'Você não participa desta pelada.';
    } else {
      errorMessage.value = 'Não foi possível carregar a rodada.';
    }
  } finally {
    isLoading.value = false;
  }
}

async function setPresence(player: RoundPlayer, status: PresenceStatus) {
  if (!round.value) return;

  updatingPlayerId.value = player.id;
  try {
    await peladasApi.updateRoundPresence(round.value.id, player.id, status);
    round.value = await peladasApi.getRoundSummary(props.id);
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) {
      notify('Você não tem permissão para alterar a presença desse jogador.');
    } else {
      notify('Não foi possível atualizar a presença. Tente novamente.');
    }
  } finally {
    updatingPlayerId.value = null;
  }
}

async function drawTeams() {
  if (!round.value) return;

  isDrawing.value = true;
  try {
    const result = await peladasApi.drawRoundTeams(round.value.id);
    round.value = {
      ...round.value,
      teams_drawn: result.teams_drawn,
      team_count: result.team_count,
      players: result.players,
    };
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) {
      notify('Só o administrador da pelada pode sortear os times.');
    } else {
      notify('Não foi possível sortear os times. Tente novamente.');
    }
  } finally {
    isDrawing.value = false;
  }
}

onIonViewWillEnter(loadRound);
</script>

<template>
  <app-shell>
    <header class="page-heading">
      <div>
        <button class="back-link" type="button" @click="router.push({ name: 'Agenda' })">
          <ion-icon :icon="arrowBackOutline" /> Agenda
        </button>
        <span class="eyebrow">RODADA DA SEMANA</span>
        <h1>Rodada</h1>
        <p>Quem confirmou presença e como os times ficaram nesta rodada.</p>
      </div>
    </header>

    <ion-spinner v-if="isLoading" />

    <ion-card v-else-if="errorMessage" class="feature-card">
      <ion-card-content>
        <p>{{ errorMessage }}</p>
      </ion-card-content>
    </ion-card>

    <template v-else-if="round">
      <ion-card class="feature-card round-head">
        <ion-card-content>
          <div class="section-kicker"><ion-icon :icon="calendarOutline" /> {{ formatRoundDate(round.date) }}</div>
          <h2>{{ round.place }}</h2>
          <p class="muted">{{ round.start_time }} às {{ round.end_time }}</p>
          <div class="progress-wrap">
            <div class="progress-label">
              <span>{{ round.confirmed_count }} confirmados</span>
              <span>de {{ round.capacity }} vagas</span>
            </div>
            <div class="progress-bar">
              <span :style="{ width: `${(round.confirmed_count / round.capacity) * 100}%` }" />
            </div>
          </div>
        </ion-card-content>
      </ion-card>

      <div class="section-title"><ion-icon :icon="peopleOutline" /> Presença</div>
      <ion-card class="feature-card">
        <ion-card-content class="no-padding">
          <ul class="player-list">
            <li v-for="player in round.players" :key="player.id" class="player-row">
              <span class="avatar">{{ initialsFor(player.name) }}</span>
              <span class="name">{{ player.name }}</span>
              <div v-if="canEditPresence(player)" class="rsvp">
                <button
                  type="button"
                  class="rsvp-yes"
                  :class="{ active: player.presence === 'CONFIRMED' }"
                  :disabled="updatingPlayerId === player.id"
                  @click="setPresence(player, 'CONFIRMED')"
                >
                  <ion-icon :icon="checkmarkOutline" /> Vou
                </button>
                <button
                  type="button"
                  class="rsvp-no"
                  :class="{ active: player.presence === 'DECLINED' }"
                  :disabled="updatingPlayerId === player.id"
                  @click="setPresence(player, 'DECLINED')"
                >
                  <ion-icon :icon="closeOutline" /> Não vou
                </button>
              </div>
              <ion-badge
                v-else
                :color="
                  player.presence === 'CONFIRMED' ? 'success' : player.presence === 'DECLINED' ? 'danger' : 'medium'
                "
              >
                {{ presenceLabel[player.presence] }}
              </ion-badge>
            </li>
          </ul>
        </ion-card-content>
      </ion-card>

      <div class="section-title"><ion-icon :icon="shuffleOutline" /> Times</div>

      <ion-card v-if="!round.teams_drawn" class="feature-card teams-empty">
        <ion-card-content>
          <ion-icon :icon="shuffleOutline" class="teams-empty-icon" />
          <p>Os times ainda não foram sorteados para esta rodada.</p>
          <ion-button v-if="isAdmin" class="form-action" :disabled="isDrawing" @click="drawTeams">
            Sortear times
          </ion-button>
          <p v-else class="sortear-note">Só o administrador da pelada pode sortear os times.</p>
        </ion-card-content>
      </ion-card>

      <template v-else>
        <div class="teams-grid">
          <ion-card v-for="team in teams" :key="team.letter" class="feature-card team-col">
            <ion-card-content>
              <h3 :style="{ color: team.color }"><span class="dot" /> Time {{ team.letter }}</h3>
              <ul>
                <li v-for="player in team.players" :key="player.id">
                  <span class="avatar">{{ initialsFor(player.name) }}</span> {{ player.name }}
                </li>
              </ul>
            </ion-card-content>
          </ion-card>
        </div>
        <ion-button v-if="isAdmin" fill="outline" :disabled="isDrawing" class="redraw-action" @click="drawTeams">
          Sortear de novo
        </ion-button>
      </template>
    </template>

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
.round-head h2 {
  margin: 8px 0 4px;
}
.muted {
  color: #68766c;
  font-size: 13px;
  margin: 0;
}
.progress-wrap {
  margin-top: 14px;
}
.progress-label {
  display: flex;
  justify-content: space-between;
  font-size: 11.5px;
  color: #68766c;
  margin-bottom: 6px;
}
.progress-bar {
  height: 6px;
  border-radius: 4px;
  background: #edf4e8;
  overflow: hidden;
}
.progress-bar span {
  display: block;
  height: 100%;
  background: #17633a;
  border-radius: 4px;
}
.section-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  color: #68766c;
  margin: 22px 0 10px;
}
.no-padding {
  padding: 0;
}
.player-list {
  list-style: none;
  margin: 0;
  padding: 0;
}
.player-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 23px;
  border-bottom: 1px solid #ecefe9;
}
.player-row:last-child {
  border-bottom: 0;
}
.player-row .name {
  flex: 1;
  min-width: 0;
  font-size: 13.5px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.avatar {
  width: 30px;
  height: 30px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #dce9d7;
  color: #17633a;
  font-size: 11px;
  font-weight: 800;
}
.rsvp {
  display: inline-flex;
  flex: none;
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
.rsvp button:disabled {
  opacity: 0.6;
  cursor: default;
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
.teams-empty ion-card-content {
  text-align: center;
  padding: 30px 20px;
}
.teams-empty-icon {
  font-size: 28px;
  color: #8a988d;
  margin-bottom: 10px;
}
.teams-empty p {
  font-size: 13px;
  color: #68766c;
  margin: 0 0 14px;
}
.sortear-note {
  font-size: 12px;
  color: #8a988d;
  margin-top: 8px !important;
}
.teams-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
}
.team-col h3 {
  margin: 0 0 10px;
  font-size: 13px;
  display: flex;
  align-items: center;
  gap: 7px;
}
.team-col .dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: currentColor;
}
.team-col ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.team-col li {
  display: flex;
  align-items: center;
  gap: 9px;
  font-size: 13px;
}
.redraw-action {
  margin-top: 14px;
  --border-radius: 10px;
  font-weight: 700;
  text-transform: none;
  letter-spacing: 0;
}
@media (max-width: 560px) {
  .teams-grid {
    grid-template-columns: 1fr;
  }
}
</style>
