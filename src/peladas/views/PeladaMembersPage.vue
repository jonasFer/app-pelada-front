<script setup lang="ts">
import { onMounted, ref } from 'vue';
import {
  IonBackButton,
  IonBadge,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonSpinner,
  IonTitle,
  IonToast,
  IonToolbar,
} from '@ionic/vue';

import * as peladasApi from '../api';
import type { LinkRequest, Member } from '../types';

const props = defineProps<{ id: string }>();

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
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button default-href="/peladas" /></ion-buttons>
        <ion-title>Jogadores</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <section v-if="canManageLinkRequests && linkRequests.filter((r) => r.status === 'PENDING').length > 0">
        <h2>Pedidos de vínculo pendentes</h2>
        <ion-list>
          <ion-item v-for="request in linkRequests.filter((r) => r.status === 'PENDING')" :key="request.id">
            <ion-label>{{ request.requested_by.name }}</ion-label>
            <ion-button slot="end" fill="outline" @click="approve(request)">Aprovar</ion-button>
            <ion-button slot="end" fill="clear" color="danger" @click="reject(request)">Rejeitar</ion-button>
          </ion-item>
        </ion-list>
      </section>

      <section>
        <h2>Adicionar jogador</h2>
        <ion-item><ion-input id="member-name" v-model="name" label="Nome" label-placement="stacked" /></ion-item>
        <ion-item
          ><ion-input id="member-phone" v-model="phone" label="Telefone (opcional)" label-placement="stacked"
        /></ion-item>
        <ion-item
          ><ion-input
            id="member-email"
            v-model="email"
            type="email"
            label="E-mail (opcional)"
            label-placement="stacked"
        /></ion-item>
        <ion-item
          ><ion-input
            id="member-position"
            v-model="preferredPosition"
            label="Posição preferida (opcional)"
            label-placement="stacked"
        /></ion-item>
        <ion-item
          ><ion-input id="member-notes" v-model="notes" label="Notas (opcional)" label-placement="stacked"
        /></ion-item>
        <ion-button :disabled="isSubmitting" @click="addMember">Adicionar jogador</ion-button>
      </section>

      <section>
        <h2>Lista de jogadores</h2>
        <ion-spinner v-if="isLoading" />
        <p v-else-if="members.length === 0">Nenhum jogador cadastrado ainda.</p>
        <ion-list v-else>
          <ion-item v-for="member in members" :key="member.id">
            <ion-label>
              <h3>
                {{ member.name }}
                <ion-badge v-if="!member.user_id" color="medium">Sem conta</ion-badge>
                <ion-badge v-if="member.status === 'INACTIVE'" color="warning">Inativo</ion-badge>
              </h3>
              <p>{{ member.role }} · {{ member.preferred_position || 'Sem posição definida' }}</p>
              <template v-if="editingMemberId === member.id">
                <ion-input v-model="editNotes" label="Notas" label-placement="stacked" />
                <ion-button size="small" @click="saveNotes(member)">Salvar</ion-button>
                <ion-button size="small" fill="clear" @click="editingMemberId = null">Cancelar</ion-button>
              </template>
              <p v-else-if="member.notes">{{ member.notes }}</p>
            </ion-label>
            <ion-button slot="end" fill="clear" size="small" @click="startEditingNotes(member)"
              >Editar notas</ion-button
            >
            <ion-button slot="end" fill="clear" size="small" color="medium" @click="toggleStatus(member)">
              {{ member.status === 'ACTIVE' ? 'Inativar' : 'Reativar' }}
            </ion-button>
          </ion-item>
        </ion-list>
      </section>

      <ion-toast :is-open="toastOpen" :message="toastMessage" :duration="3500" @didDismiss="toastOpen = false" />
    </ion-content>
  </ion-page>
</template>

<style scoped>
section {
  margin-bottom: 28px;
}
h2 {
  font-size: 16px;
  margin-bottom: 10px;
}
ion-badge {
  margin-left: 6px;
}
</style>
