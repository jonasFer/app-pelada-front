<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonChip,
  IonIcon,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonToast,
  onIonViewWillEnter,
} from '@ionic/vue';
import { calendarOutline, cashOutline, checkmarkCircleOutline, peopleOutline, statsChartOutline } from 'ionicons/icons';

import { useAuth } from '../auth/useAuth';
import { getFinance } from '../finance/api';
import type { Charge } from '../finance/api';
import * as peladasApi from '../peladas/api';
import type { Member, Pelada, PresenceStatus, Round } from '../peladas/types';
import AppShell from '../shared/components/AppShell.vue';

const router = useRouter();
const { currentUserId, currentUserName } = useAuth();
const peladas = ref<Pelada[]>([]);
const selectedPeladaId = ref('');
const members = ref<Member[]>([]);
const round = ref<Round | null>(null);
const charges = ref<Charge[]>([]);
const financeLoaded = ref(false);
const isLoading = ref(true);
const isUpdating = ref(false);
const toastMessage = ref('');
const toastOpen = ref(false);
let requestNumber = 0;

const pelada = computed(() => peladas.value.find((item) => item.id === selectedPeladaId.value) ?? null);
const self = computed(() => members.value.find((member) => member.user_id === currentUserId.value) ?? null);
const selfPresence = computed(
  () => round.value?.players.find((player) => player.id === self.value?.id)?.presence ?? null,
);
const ownPendingCharges = computed(() =>
  charges.value.filter((charge) => charge.member_id === self.value?.id && !charge.paid_at),
);
const firstName = computed(() => currentUserName.value?.trim().split(/\s+/)[0] ?? '');
const nextDateFormatter = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' });

function formatRoundDate(value: string): string {
  const [year, month, day] = value.split('-').map(Number);
  const label = nextDateFormatter.format(new Date(year, month - 1, day));
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function notify(message: string) {
  toastMessage.value = message;
  toastOpen.value = true;
}

async function loadSelected() {
  const currentRequest = ++requestNumber;
  const currentPelada = pelada.value;
  members.value = [];
  round.value = null;
  charges.value = [];
  financeLoaded.value = false;
  if (!currentPelada) {
    isLoading.value = false;
    return;
  }

  isLoading.value = true;
  const today = new Date();
  const period = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  const [membersResult, roundResult, financeResult] = await Promise.allSettled([
    peladasApi.listMembers(currentPelada.id),
    currentPelada.schedule ? peladasApi.getRoundSummary(currentPelada.id) : Promise.resolve(null),
    getFinance(currentPelada.id, period),
  ]);
  if (currentRequest !== requestNumber) return;

  members.value = membersResult.status === 'fulfilled' ? membersResult.value : [];
  round.value = roundResult.status === 'fulfilled' ? roundResult.value : null;
  charges.value = financeResult.status === 'fulfilled' ? financeResult.value.charges : [];
  financeLoaded.value = financeResult.status === 'fulfilled';
  if (membersResult.status === 'rejected' || roundResult.status === 'rejected') {
    notify('Alguns dados da pelada não puderam ser carregados.');
  }
  isLoading.value = false;
}

async function loadPeladas() {
  isLoading.value = true;
  try {
    peladas.value = await peladasApi.listPeladas();
    if (!peladas.value.some((item) => item.id === selectedPeladaId.value)) {
      selectedPeladaId.value = peladas.value[0]?.id ?? '';
    } else {
      await loadSelected();
    }
  } catch {
    notify('Não foi possível carregar suas peladas.');
    isLoading.value = false;
  }
}

async function updatePresence(status: PresenceStatus) {
  if (!round.value || !self.value) return;
  isUpdating.value = true;
  try {
    await peladasApi.updateRoundPresence(round.value.id, self.value.id, status);
    round.value = await peladasApi.getRoundSummary(selectedPeladaId.value);
    notify('Presença atualizada.');
  } catch {
    notify('Não foi possível atualizar sua presença. Tente novamente.');
  } finally {
    isUpdating.value = false;
  }
}

watch(selectedPeladaId, () => {
  void loadSelected();
});
watch(currentUserId, () => {
  if (selectedPeladaId.value) void loadSelected();
});
onIonViewWillEnter(loadPeladas);
</script>

<template>
  <app-shell>
    <header class="page-heading">
      <div>
        <span class="eyebrow">VISÃO GERAL</span>
        <h1>Olá{{ firstName ? `, ${firstName}` : '' }}! <span aria-hidden="true">👋</span></h1>
        <p>Veja o que acontece na sua pelada e o que precisa da sua atenção.</p>
      </div>
      <div v-if="peladas.length" class="pelada-picker">
        <label for="pelada-select">Sua pelada</label>
        <ion-select id="pelada-select" v-model="selectedPeladaId" interface="popover" aria-label="Selecionar pelada">
          <ion-select-option v-for="item in peladas" :key="item.id" :value="item.id">{{ item.name }}</ion-select-option>
        </ion-select>
      </div>
    </header>

    <ion-spinner v-if="isLoading" />
    <ion-card v-else-if="!pelada" class="feature-card empty-card">
      <ion-card-content>
        <h2>Você ainda não participa de nenhuma pelada</h2>
        <p>Crie uma pelada ou entre com um código de convite para começar.</p>
        <ion-button router-link="/peladas">Ir para Peladas</ion-button>
      </ion-card-content>
    </ion-card>
    <div v-else class="home-grid">
      <section class="primary-column">
        <ion-card class="feature-card next-card">
          <ion-card-content>
            <div class="card-top">
              <div class="section-kicker"><ion-icon :icon="calendarOutline" /> PRÓXIMA PELADA</div>
              <ion-chip color="success">{{ self?.role === 'ADMIN' ? 'Administrador' : 'Jogador' }}</ion-chip>
            </div>
            <h2>{{ pelada.name }}</h2>
            <template v-if="round">
              <div class="event-details">
                <div>
                  <strong>{{ formatRoundDate(round.date) }}</strong><span
                    >{{ round.start_time }} às {{ round.end_time }}</span
                  >
                </div>
                <div>
                  <strong>Local</strong><span>{{ round.place }}</span>
                </div>
              </div>
              <div class="attendance">
                <div>
                  <strong>{{ round.confirmed_count }}{{ round.capacity ? ` de ${round.capacity}` : '' }}</strong>
                  confirmados
                  <span v-if="round.capacity">
                    · {{ Math.max(0, round.capacity - round.confirmed_count) }} vagas restantes</span
                  >
                </div>
                <div v-if="round.capacity" class="attendance-track">
                  <span :style="{ width: Math.min(100, (round.confirmed_count / round.capacity) * 100) + '%' }" />
                </div>
              </div>
              <div class="next-actions">
                <ion-button
                  v-if="self && selfPresence !== 'CONFIRMED'"
                  :disabled="isUpdating"
                  @click="updatePresence('CONFIRMED')"
                  >Confirmar presença</ion-button
                >
                <ion-button
                  v-if="self && selfPresence !== 'DECLINED'"
                  fill="outline"
                  :disabled="isUpdating"
                  @click="updatePresence('DECLINED')"
                  >Não vou</ion-button
                >
                <span v-if="selfPresence" :class="selfPresence === 'CONFIRMED' ? 'presence-ok' : 'presence-pending'">
                  {{
                    selfPresence === 'CONFIRMED'
                      ? 'Sua presença está confirmada'
                      : selfPresence === 'DECLINED'
                        ? 'Você informou que não vai'
                        : 'Você ainda não respondeu'
                  }}
                </span>
              </div>
            </template>
            <div v-else class="empty-schedule">
              <p v-if="!pelada.schedule">Esta pelada ainda não tem agenda definida.</p>
              <p v-else>Não foi possível carregar a próxima rodada.</p>
              <ion-button
                v-if="!pelada.schedule && self?.role === 'ADMIN'"
                :router-link="`/peladas/${pelada.id}/agenda`"
                >Definir agenda</ion-button
              >
            </div>
          </ion-card-content>
        </ion-card>
      </section>

      <aside class="secondary-column">
        <ion-card class="feature-card alerts-card">
          <ion-card-content>
            <div class="section-kicker">PRECISA DA SUA ATENÇÃO</div>
            <h2>Seus avisos</h2>
            <div v-if="round && selfPresence === 'PENDING'" class="notice notice-amber">
              <ion-icon :icon="calendarOutline" />
              <div><strong>Confirme sua presença</strong><span>Responda antes da próxima pelada.</span></div>
            </div>
            <div v-if="ownPendingCharges.length" class="notice notice-green">
              <ion-icon :icon="cashOutline" />
              <div>
                <strong>Pagamento em aberto</strong
                ><span>Você tem {{ ownPendingCharges.length }} cobrança(s) pendente(s) neste mês.</span>
              </div>
            </div>
            <div
              v-if="financeLoaded && self && selfPresence !== 'PENDING' && !ownPendingCharges.length"
              class="notice notice-green"
            >
              <ion-icon :icon="checkmarkCircleOutline" />
              <div><strong>Tudo em dia</strong><span>Nenhuma pendência encontrada para esta pelada.</span></div>
            </div>
          </ion-card-content>
        </ion-card>
        <ion-card class="feature-card shortcuts-card">
          <ion-card-content>
            <div class="section-kicker">ACESSO RÁPIDO</div>
            <h2>Ir direto ao ponto</h2>
            <button type="button" @click="router.push({ name: 'PeladaRound', params: { id: pelada.id } })">
              <ion-icon :icon="peopleOutline" /><span>Lista de presença</span><b>→</b>
            </button>
            <button type="button" @click="router.push({ name: 'PeladaRound', params: { id: pelada.id } })">
              <ion-icon :icon="statsChartOutline" /><span>Times da rodada</span><b>→</b>
            </button>
          </ion-card-content>
        </ion-card>
      </aside>
    </div>

    <template #overlays>
      <ion-toast
        :is-open="toastOpen"
        :message="toastMessage"
        :duration="3000"
        position="bottom"
        @didDismiss="toastOpen = false"
      />
    </template>
  </app-shell>
</template>

<style scoped>
.pelada-picker {
  width: min(260px, 100%);
  background: #fff;
  border: 1px solid #e1e7df;
  border-radius: 12px;
  padding: 8px 13px;
}
.pelada-picker label {
  display: block;
  color: #8a988d;
  font-size: 11px;
  font-weight: 700;
}
.pelada-picker ion-select {
  min-height: 26px;
  font-size: 14px;
  font-weight: 700;
  --placeholder-color: #19251d;
}
.home-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.55fr) minmax(270px, 0.8fr);
  gap: 18px;
}
.primary-column,
.secondary-column {
  display: grid;
  align-content: start;
  gap: 18px;
}
.event-details {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  margin: 19px 0;
}
.event-details > div {
  padding: 14px;
  background: #f7f9f4;
  border-radius: 11px;
}
.event-details strong,
.event-details span {
  display: block;
}
.event-details strong {
  font-size: 14px;
}
.event-details span {
  font-size: 12px;
  color: #68766c;
  margin-top: 3px;
}
.attendance {
  padding: 16px 0;
  border-top: 1px solid #edf0eb;
  font-size: 13px;
  color: #68766c;
}
.attendance strong {
  color: #19251d;
}
.attendance-track {
  height: 8px;
  background: #e9ede6;
  border-radius: 8px;
  overflow: hidden;
  margin-top: 10px;
}
.attendance-track span {
  display: block;
  height: 100%;
  background: #17633a;
  border-radius: 8px;
}
.next-actions {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}
.next-actions ion-button {
  --border-radius: 9px;
  font-weight: 700;
  text-transform: none;
  letter-spacing: 0;
  margin: 0;
}
.presence-ok,
.presence-pending {
  font-size: 12px;
  font-weight: 650;
}
.presence-ok {
  color: #17633a;
}
.presence-pending {
  color: #a16c2d;
}
.empty-schedule {
  padding: 15px 0;
}
.empty-card {
  margin-top: 24px;
}
.alerts-card h2,
.shortcuts-card h2 {
  font-size: 18px;
  margin: 9px 0 17px;
}
.shortcuts-card button {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  border: 0;
  border-bottom: 1px solid #edf0eb;
  background: transparent;
  color: #19251d;
  font: inherit;
  font-size: 13px;
  font-weight: 650;
  text-align: left;
  padding: 12px 0;
  cursor: pointer;
}
.shortcuts-card button:last-child {
  border-bottom: 0;
}
.shortcuts-card button:hover {
  color: #17633a;
}
.shortcuts-card button ion-icon {
  font-size: 18px;
  color: #17633a;
}
.shortcuts-card button b {
  margin-left: auto;
  color: #8a988d;
}
@media (max-width: 950px) {
  .home-grid {
    grid-template-columns: 1fr;
  }
  .secondary-column {
    grid-template-columns: 1fr 1fr;
  }
}
@media (max-width: 650px) {
  .pelada-picker {
    width: 100%;
  }
  .secondary-column,
  .event-details {
    grid-template-columns: 1fr;
  }
}
</style>
