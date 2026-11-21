<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { IonBadge, IonButton, IonCard, IonCardContent, IonIcon, IonInput, IonSpinner, IonToast } from '@ionic/vue';
import { arrowBackOutline, peopleOutline, personAddOutline } from 'ionicons/icons';

import AppShell from '../../shared/components/AppShell.vue';
import * as peladasApi from '../api';
import type { LinkRequest, Member } from '../types';

const props = defineProps<{ id: string }>();
const router = useRouter();

const members = ref<Member[]>([]);
const linkRequests = ref<LinkRequest[]>([]);
const canManageLinkRequests = ref(true);
const isLoading = ref(true);

const name = ref('');
const phone = ref('');
const email = ref('');
const preferredPosition = ref('');
const notes = ref('');
const isSubmitting = ref(false);

const editingMemberId = ref<string | null>(null);
const editNotes = ref('');

const toastMessage = ref('');
const toastOpen = ref(false);

function notify(message: string) {
  toastMessage.value = message;
  toastOpen.value = true;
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
  try {
    linkRequests.value = await peladasApi.listLinkRequests(props.id);
    canManageLinkRequests.value = true;
  } catch {
    // só admins veem pedidos de vínculo; 403 aqui é esperado para quem não é admin
    canManageLinkRequests.value = false;
  }
}

function resetForm() {
  name.value = '';
  phone.value = '';
  email.value = '';
  preferredPosition.value = '';
  notes.value = '';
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
      preferred_position: preferredPosition.value.trim() || undefined,
      notes: notes.value.trim() || undefined,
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

function startEditingNotes(member: Member) {
  editingMemberId.value = member.id;
  editNotes.value = member.notes ?? '';
}

async function saveNotes(member: Member) {
  try {
    const updated = await peladasApi.updateMember(props.id, member.id, { notes: editNotes.value.trim() || undefined });
    members.value = members.value.map((m) => (m.id === updated.id ? updated : m));
    editingMemberId.value = null;
  } catch {
    notify('Não foi possível salvar as notas.');
  }
}

async function toggleStatus(member: Member) {
  const nextStatus = member.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
  try {
    const updated = await peladasApi.updateMember(props.id, member.id, { status: nextStatus });
    members.value = members.value.map((m) => (m.id === updated.id ? updated : m));
  } catch {
    notify('Não foi possível atualizar o status do jogador.');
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

onMounted(async () => {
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
                    <th>Notas</th>
                    <th class="actions-col">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="member in members" :key="member.id">
                    <td>
                      <div class="member-name">
                        {{ member.name }}
                        <ion-badge v-if="!member.user_id" color="medium">Sem conta</ion-badge>
                        <ion-badge v-if="member.status === 'INACTIVE'" color="warning">Inativo</ion-badge>
                      </div>
                    </td>
                    <td>{{ member.role }}</td>
                    <td>{{ member.preferred_position || '—' }}</td>
                    <td class="notes-cell">
                      <template v-if="editingMemberId === member.id">
                        <ion-input v-model="editNotes" fill="outline" />
                        <ion-button size="small" @click="saveNotes(member)">Salvar</ion-button>
                        <ion-button size="small" fill="clear" @click="editingMemberId = null">Cancelar</ion-button>
                      </template>
                      <span v-else-if="member.notes" class="member-notes">{{ member.notes }}</span>
                      <span v-else class="member-notes muted">—</span>
                    </td>
                    <td class="actions-col">
                      <div class="actions-stack">
                        <ion-button fill="clear" size="small" @click="startEditingNotes(member)"
                          >Editar notas</ion-button
                        >
                        <ion-button fill="clear" size="small" color="medium" @click="toggleStatus(member)">
                          {{ member.status === 'ACTIVE' ? 'Inativar' : 'Reativar' }}
                        </ion-button>
                      </div>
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
                <label for="member-position">Posição preferida (opcional)</label>
                <ion-input id="member-position" v-model="preferredPosition" fill="outline" placeholder="Goleiro" />
              </div>
              <div class="field">
                <label for="member-notes">Notas (opcional)</label>
                <ion-input id="member-notes" v-model="notes" fill="outline" placeholder="Usado no sorteio" />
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
.member-name ion-badge {
  flex-shrink: 0;
  white-space: nowrap;
}
.member-notes {
  color: #68766c;
}
.notes-cell ion-input {
  display: inline-block;
  min-width: 160px;
  margin-right: 6px;
  --background: #fff;
  --border-color: #dce5d9;
  --border-radius: 8px;
  --padding-start: 10px;
  --padding-end: 10px;
  min-height: 36px;
}
.name-col {
  width: 28%;
}
.role-col {
  width: 90px;
}
.actions-col {
  width: 110px;
}
.actions-stack {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
}
.actions-stack ion-button {
  margin: 0;
  --padding-start: 4px;
  --padding-end: 4px;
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
@media (max-width: 950px) {
  .members-grid {
    grid-template-columns: 1fr;
  }
}
</style>
