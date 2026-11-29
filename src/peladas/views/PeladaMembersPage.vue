<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import {
  IonBadge,
  IonButton,
  IonCard,
  IonCardContent,
  IonIcon,
  IonInput,
  IonSpinner,
  IonToggle,
  IonToast,
  onIonViewWillEnter,
} from '@ionic/vue';
import {
  arrowBackOutline,
  calendarOutline,
  informationCircleOutline,
  peopleOutline,
  personAddOutline,
  settingsOutline,
} from 'ionicons/icons';

import { useAuth } from '../../auth/useAuth';
import AppShell from '../../shared/components/AppShell.vue';
import PositionsSelect from '../../shared/components/PositionsSelect.vue';
import StarRating from '../../shared/components/StarRating.vue';
import { initialsFor } from '../../shared/utils/initials';
import * as peladasApi from '../api';
import { isAdminMembership, resolveSelfMembership } from '../membership';
import { formatSchedule } from '../schedule';
import type { LinkRequest, Member, Pelada } from '../types';

const props = defineProps<{ id: string }>();
const router = useRouter();
const { currentUserId } = useAuth();

const pelada = ref<Pelada | null>(null);
const members = ref<Member[]>([]);
const linkRequests = ref<LinkRequest[]>([]);
const isLoading = ref(true);

const canManageLinkRequests = computed(() =>
  isAdminMembership(resolveSelfMembership(members.value, currentUserId.value)),
);

const name = ref('');
const phone = ref('');
const email = ref('');
const preferredPositions = ref<string[]>([]);
const skillRating = ref<number | null>(null);
const isMonthlyMember = ref(false);
const isSubmitting = ref(false);

const toastMessage = ref('');
const toastOpen = ref(false);

function notify(message: string) {
  toastMessage.value = message;
  toastOpen.value = true;
}

async function loadPelada() {
  try {
    pelada.value = await peladasApi.getPelada(props.id);
  } catch {
    notify('Não foi possível carregar os dados da pelada.');
  }
}

async function loadMembers() {
  isLoading.value = true;
  try {
    members.value = await peladasApi.listMembers(props.id);
  } catch {
    notify('Não foi possível carregar os jogadores.');
  } finally {
    isLoading.value = false;
  }
}

async function loadLinkRequests() {
  if (!canManageLinkRequests.value) return;

  try {
    linkRequests.value = await peladasApi.listLinkRequests(props.id);
  } catch {
    // só admins veem pedidos de vínculo; 403 aqui seria inesperado, já que
    // canManageLinkRequests só é true quando o próprio membro é admin.
  }
}

function resetForm() {
  name.value = '';
  phone.value = '';
  email.value = '';
  preferredPositions.value = [];
  skillRating.value = null;
  isMonthlyMember.value = false;
}

async function addMember() {
  const trimmedName = name.value.trim();
  if (!trimmedName) return notify('Informe o nome do jogador.');

  isSubmitting.value = true;
  try {
    const member = await peladasApi.addMember(props.id, {
      name: trimmedName,
      phone: phone.value.trim() || undefined,
      email: email.value.trim() || undefined,
      preferred_positions: preferredPositions.value.length > 0 ? preferredPositions.value : undefined,
      skill_rating: skillRating.value ?? undefined,
      is_monthly_member: isMonthlyMember.value,
    });
    members.value = [...members.value, member];
    resetForm();
    notify('Jogador cadastrado.');
  } catch {
    notify('Não foi possível cadastrar o jogador. Confira os dados e tente novamente.');
  } finally {
    isSubmitting.value = false;
  }
}

async function approve(request: LinkRequest) {
  try {
    const updated = await peladasApi.approveLinkRequest(props.id, request.id);
    linkRequests.value = linkRequests.value.map((r) => (r.id === updated.id ? updated : r));
    await loadMembers();
  } catch {
    notify('Não foi possível aprovar o vínculo.');
  }
}

async function reject(request: LinkRequest) {
  try {
    const updated = await peladasApi.rejectLinkRequest(props.id, request.id);
    linkRequests.value = linkRequests.value.map((r) => (r.id === updated.id ? updated : r));
  } catch {
    notify('Não foi possível rejeitar o vínculo.');
  }
}

onIonViewWillEnter(async () => {
  await loadPelada();
  await loadMembers();
  await loadLinkRequests();
});
</script>

<template>
  <app-shell>
    <header class="page-heading">
      <div>
        <button class="back-link" type="button" @click="router.push({ name: 'Peladas' })">
          <ion-icon :icon="arrowBackOutline" /> Peladas
        </button>
        <span class="eyebrow">JOGADORES</span>
        <h1>Gerenciar jogadores</h1>
        <p>Cadastre jogadores sem conta, acompanhe quem já se vinculou e revise pedidos de vínculo.</p>
        <p v-if="pelada?.schedule" class="schedule-summary">
          <ion-icon :icon="calendarOutline" /> {{ formatSchedule(pelada.schedule) }}
        </p>
      </div>
      <div class="header-actions">
        <ion-button fill="outline" size="small" :router-link="`/peladas/${id}/agenda`">
          <ion-icon slot="start" :icon="calendarOutline" />
          {{ pelada?.schedule ? 'Editar agenda' : 'Definir agenda' }}
        </ion-button>
        <ion-button fill="outline" size="small" :router-link="`/peladas/${id}/configuracoes`">
          <ion-icon slot="start" :icon="settingsOutline" />
          Configurações
        </ion-button>
      </div>
    </header>

    <section v-if="canManageLinkRequests && linkRequests.filter((r) => r.status === 'PENDING').length > 0">
      <ion-card class="feature-card">
        <ion-card-content>
          <div class="section-kicker">PENDENTES</div>
          <h2>Pedidos de vínculo</h2>
          <ul class="link-requests">
            <li v-for="request in linkRequests.filter((r) => r.status === 'PENDING')" :key="request.id">
              <span>{{ request.requested_by.name }}</span>
              <span class="link-request-actions">
                <ion-button fill="outline" size="small" @click="approve(request)">Aprovar</ion-button>
                <ion-button fill="clear" size="small" color="danger" @click="reject(request)">Rejeitar</ion-button>
              </span>
            </li>
          </ul>
        </ion-card-content>
      </ion-card>
    </section>

    <div class="members-grid">
      <section class="primary-column">
        <ion-card class="feature-card">
          <ion-card-content>
            <div class="section-kicker"><ion-icon :icon="peopleOutline" /> LISTA</div>
            <h2>Jogadores</h2>
            <ion-spinner v-if="isLoading" />
            <p v-else-if="members.length === 0" class="muted">Nenhum jogador cadastrado ainda.</p>
            <div v-else class="members-table-wrapper">
              <table class="members-table">
                <thead>
                  <tr>
                    <th class="name-col">Nome</th>
                    <th class="role-col">Papel</th>
                    <th>Posição</th>
                    <th>Nota</th>
                    <th class="actions-col">Detalhes</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="member in members" :key="member.id">
                    <td data-label="Nome">
                      <div class="member-name">
                        <span class="avatar">{{ initialsFor(member.name) }}</span>
                        <span class="member-name-text">{{ member.name }}</span>
                        <ion-badge v-if="!member.user_id" color="medium">Sem conta</ion-badge>
                        <ion-badge v-if="member.status === 'INACTIVE'" color="warning">Inativo</ion-badge>
                      </div>
                    </td>
                    <td data-label="Papel">{{ member.role }}</td>
                    <td data-label="Posição">
                      {{ member.preferred_positions.length > 0 ? member.preferred_positions.join(', ') : '—' }}
                    </td>
                    <td data-label="Nota"><star-rating :model-value="member.skill_rating" readonly size="small" /></td>
                    <td class="actions-col" data-label="Detalhes">
                      <ion-button
                        fill="clear"
                        size="small"
                        :aria-label="`Ver detalhes de ${member.name}`"
                        :router-link="`/peladas/${id}/jogadores/${member.id}`"
                      >
                        <ion-icon slot="icon-only" :icon="informationCircleOutline" />
                      </ion-button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </ion-card-content>
        </ion-card>
      </section>

      <aside class="secondary-column">
        <ion-card class="feature-card">
          <ion-card-content>
            <div class="section-kicker"><ion-icon :icon="personAddOutline" /> NOVO JOGADOR</div>
            <h2>Adicionar jogador</h2>
            <form novalidate @submit.prevent="addMember">
              <div class="field">
                <label for="member-name">Nome</label>
                <ion-input id="member-name" v-model="name" fill="outline" placeholder="Nome do jogador" />
              </div>
              <div class="field">
                <label for="member-phone">Telefone (opcional)</label>
                <ion-input id="member-phone" v-model="phone" fill="outline" placeholder="11999990000" />
              </div>
              <div class="field">
                <label for="member-email">E-mail (opcional)</label>
                <ion-input
                  id="member-email"
                  v-model="email"
                  type="email"
                  fill="outline"
                  placeholder="jogador@exemplo.com"
                />
              </div>
              <div class="field">
                <label>Posições preferidas (opcional)</label>
                <positions-select v-model="preferredPositions" />
              </div>
              <div class="field">
                <label>Nota de habilidade (opcional)</label>
                <star-rating v-model="skillRating" />
              </div>
              <div class="field">
                <ion-toggle v-model="isMonthlyMember" justify="space-between">Mensalista</ion-toggle>
              </div>
              <ion-button type="submit" expand="block" class="form-action" :disabled="isSubmitting"
                >Adicionar jogador</ion-button
              >
            </form>
          </ion-card-content>
        </ion-card>
      </aside>
    </div>

    <template #overlays>
      <ion-toast :is-open="toastOpen" :message="toastMessage" :duration="3500" @didDismiss="toastOpen = false" />
    </template>
  </app-shell>
</template>

<style scoped>
.header-actions {
  display: flex;
  gap: 8px;
}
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
.schedule-summary {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 10px 0 0;
  font-size: 13px;
  font-weight: 650;
  color: #17633a;
}
section {
  margin-bottom: 18px;
}
.members-grid {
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

.link-requests {
  list-style: none;
  margin: 0;
  padding: 0;
}
.link-requests li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid #edf0eb;
  color: #19251d;
  font-size: 14px;
  font-weight: 650;
}
.link-requests li:last-child {
  border-bottom: 0;
}
.link-request-actions {
  display: flex;
  gap: 6px;
}

.members-table-wrapper {
  overflow-x: auto;
  margin-top: 4px;
}
.members-table {
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
  font-size: 13px;
  color: #19251d;
}
.members-table th {
  text-align: left;
  font-size: 11px;
  letter-spacing: 0.6px;
  font-weight: 800;
  color: #8a988d;
  padding: 0 12px 10px;
  border-bottom: 1px solid #e1e7df;
  white-space: nowrap;
}
.members-table td {
  padding: 12px;
  border-bottom: 1px solid #edf0eb;
  vertical-align: middle;
  color: #19251d;
  overflow-wrap: break-word;
}
.members-table tbody tr:last-child td {
  border-bottom: 0;
}
.member-name {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-weight: 700;
  color: #19251d;
}
.member-name .avatar {
  width: 30px;
  height: 30px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #dce9d7;
  color: #17633a;
  font-size: 12px;
  font-weight: 800;
}
.member-name-text {
  overflow-wrap: break-word;
}
.member-name ion-badge {
  flex-shrink: 0;
  white-space: nowrap;
}
.name-col {
  width: 32%;
}
.role-col {
  width: 90px;
}
.actions-col {
  width: 72px;
  text-align: center;
}
.actions-col ion-button {
  margin: 0;
  --color: #17633a;
  font-size: 20px;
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
.field ion-input {
  --background: #fff;
  --border-color: #dce5d9;
  --border-radius: 10px;
  --padding-start: 14px;
  --padding-end: 14px;
  --color: #19251d;
  min-height: 48px;
}
.form-action {
  margin: 4px 0 0;
  --border-radius: 10px;
  font-weight: 700;
  text-transform: none;
  letter-spacing: 0;
}
/*
 * O breakpoint de 2 colunas precisa de mais do que os 950px "de livro":
 * a partir de 768px o menu lateral (ion-split-pane when="md") fica fixo e
 * consome ~280px de largura real, então a área de conteúdo fica mais
 * estreita que a viewport — sem essa folga o card "Adicionar jogador"
 * ficava sobreposto ao card "Jogadores" antes de empilhar.
 */
@media (max-width: 1180px) {
  .members-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .members-table thead {
    display: none;
  }
  .members-table,
  .members-table tbody,
  .members-table tr,
  .members-table td {
    display: block;
    width: 100%;
  }
  .members-table tbody tr {
    margin-bottom: 12px;
    border: 1px solid #e1e7df;
    border-radius: 11px;
    padding: 4px 12px;
  }
  .members-table td {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 9px 0;
  }
  .members-table td::before {
    content: attr(data-label);
    flex-shrink: 0;
    font-size: 11px;
    letter-spacing: 0.5px;
    font-weight: 800;
    color: #8a988d;
  }
  .members-table td[data-label='Nome'] {
    justify-content: flex-start;
  }
  .members-table td[data-label='Nome']::before {
    display: none;
  }
  .actions-col {
    justify-content: flex-end !important;
  }
}
</style>
