<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import {
  IonBadge,
  IonButton,
  IonCard,
  IonCardContent,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonSpinner,
  IonToast,
} from '@ionic/vue';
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
          <ion-list lines="none">
            <ion-item v-for="request in linkRequests.filter((r) => r.status === 'PENDING')" :key="request.id">
              <ion-label>{{ request.requested_by.name }}</ion-label>
              <ion-button slot="end" fill="outline" size="small" @click="approve(request)">Aprovar</ion-button>
              <ion-button slot="end" fill="clear" size="small" color="danger" @click="reject(request)"
                >Rejeitar</ion-button
              >
            </ion-item>
          </ion-list>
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
            <ion-list v-else lines="none" class="members-list">
              <ion-item v-for="member in members" :key="member.id">
                <ion-label>
                  <h3>
                    {{ member.name }}
                    <ion-badge v-if="!member.user_id" color="medium">Sem conta</ion-badge>
                    <ion-badge v-if="member.status === 'INACTIVE'" color="warning">Inativo</ion-badge>
                  </h3>
                  <p>{{ member.role }} · {{ member.preferred_position || 'Sem posição definida' }}</p>
                  <template v-if="editingMemberId === member.id">
                    <ion-input v-model="editNotes" label="Notas" label-placement="stacked" fill="outline" />
                    <ion-button size="small" @click="saveNotes(member)">Salvar</ion-button>
                    <ion-button size="small" fill="clear" @click="editingMemberId = null">Cancelar</ion-button>
                  </template>
                  <p v-else-if="member.notes" class="member-notes">{{ member.notes }}</p>
                </ion-label>
                <ion-button slot="end" fill="clear" size="small" @click="startEditingNotes(member)"
                  >Editar notas</ion-button
                >
                <ion-button slot="end" fill="clear" size="small" color="medium" @click="toggleStatus(member)">
                  {{ member.status === 'ACTIVE' ? 'Inativar' : 'Reativar' }}
                </ion-button>
              </ion-item>
            </ion-list>
          </ion-card-content>
        </ion-card>
      </section>

      <aside class="secondary-column">
        <ion-card class="feature-card">
          <ion-card-content>
            <div class="section-kicker"><ion-icon :icon="personAddOutline" /> NOVO JOGADOR</div>
            <h2>Adicionar jogador</h2>
            <ion-input
              id="member-name"
              v-model="name"
              label="Nome"
              label-placement="stacked"
              fill="outline"
              class="form-field"
            />
            <ion-input
              id="member-phone"
              v-model="phone"
              label="Telefone (opcional)"
              label-placement="stacked"
              fill="outline"
              class="form-field"
            />
            <ion-input
              id="member-email"
              v-model="email"
              type="email"
              label="E-mail (opcional)"
              label-placement="stacked"
              fill="outline"
              class="form-field"
            />
            <ion-input
              id="member-position"
              v-model="preferredPosition"
              label="Posição preferida (opcional)"
              label-placement="stacked"
              fill="outline"
              class="form-field"
            />
            <ion-input
              id="member-notes"
              v-model="notes"
              label="Notas (opcional)"
              label-placement="stacked"
              fill="outline"
              class="form-field"
            />
            <ion-button expand="block" class="form-action" :disabled="isSubmitting" @click="addMember"
              >Adicionar jogador</ion-button
            >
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
.members-list ion-item {
  --background: #f7f9f4;
  --border-radius: 11px;
  margin-bottom: 10px;
}
.member-notes {
  color: #68766c;
  font-size: 12px;
}
.form-field {
  margin-bottom: 12px;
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
