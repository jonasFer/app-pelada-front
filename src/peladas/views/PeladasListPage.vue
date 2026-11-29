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
import { addCircleOutline, footballOutline, keyOutline, shareOutline } from 'ionicons/icons';

import AppShell from '../../shared/components/AppShell.vue';
import * as peladasApi from '../api';
import { ApiError } from '../../shared/http-errors';
import { buildInviteMessage } from '../invite-message';
import { formatSchedule } from '../schedule';
import type { JoinCandidate, Pelada } from '../types';

const router = useRouter();

const peladas = ref<Pelada[]>([]);
const isLoading = ref(true);
const newPeladaName = ref('');
const isCreating = ref(false);
const inviteCode = ref('');
const isJoining = ref(false);
const joinCandidates = ref<JoinCandidate[] | null>(null);
const linkRequestedIds = ref<Set<string>>(new Set());
const isLinking = ref<string | null>(null);
const toastMessage = ref('');
const toastOpen = ref(false);

function notify(message: string) {
  toastMessage.value = message;
  toastOpen.value = true;
}

async function loadPeladas() {
  isLoading.value = true;
  try {
    peladas.value = await peladasApi.listPeladas();
  } catch {
    notify('Não foi possível carregar suas peladas.');
  } finally {
    isLoading.value = false;
  }
}

async function createPelada() {
  const name = newPeladaName.value.trim();
  if (!name) return notify('Informe um nome para a pelada.');

  isCreating.value = true;
  try {
    const pelada = await peladasApi.createPelada(name);
    newPeladaName.value = '';
    peladas.value = [...peladas.value, pelada];
    router.push({ name: 'PeladaMembers', params: { id: pelada.id } });
  } catch {
    notify('Não foi possível criar a pelada. Tente novamente.');
  } finally {
    isCreating.value = false;
  }
}

async function joinWithCode() {
  const code = inviteCode.value.trim();
  if (!code) return notify('Informe o código de convite.');

  isJoining.value = true;
  joinCandidates.value = null;
  try {
    const result = await peladasApi.joinPelada(code);
    if (result.status === 'joined') {
      inviteCode.value = '';
      notify('Você entrou na pelada!');
      router.push({ name: 'PeladaMembers', params: { id: result.membership.pelada_id } });
    } else {
      joinCandidates.value = result.candidates;
    }
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notify('Código de convite não encontrado.');
    } else if (error instanceof ApiError && error.status === 409) {
      notify('Você já é membro dessa pelada.');
    } else {
      notify('Não foi possível entrar na pelada. Tente novamente.');
    }
  } finally {
    isJoining.value = false;
  }
}

async function requestLink(candidate: JoinCandidate) {
  isLinking.value = candidate.id;
  try {
    await peladasApi.createLinkRequest(candidate.pelada_id, candidate.id);
    linkRequestedIds.value = new Set(linkRequestedIds.value).add(candidate.id);
    notify('Pedido de vínculo enviado. Aguarde a aprovação do administrador da pelada.');
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) {
      notify(error.message || 'Esse cadastro já está vinculado ou você já tem um pedido pendente para ele.');
    } else {
      notify('Não foi possível enviar o pedido de vínculo. Tente novamente.');
    }
  } finally {
    isLinking.value = null;
  }
}

async function shareInvite(pelada: Pelada) {
  const message = buildInviteMessage(pelada, import.meta.env.VITE_PUBLIC_APP_URL || window.location.origin);

  if (navigator.share) {
    try {
      await navigator.share({ text: message });
    } catch {
      // usuário cancelou o compartilhamento nativo; nada a fazer
    }
    return;
  }

  try {
    await navigator.clipboard.writeText(message);
    notify('Mensagem copiada! Cole no WhatsApp ou onde quiser enviar.');
  } catch {
    notify(`Não foi possível copiar. Código de convite: ${pelada.invite_code}`);
  }
}

onMounted(loadPeladas);
</script>

<template>
  <app-shell>
    <header class="page-heading">
      <div>
        <span class="eyebrow">SUAS PELADAS</span>
        <h1>Peladas</h1>
        <p>Crie uma pelada nova, entre com um código de convite ou acesse os jogadores de cada uma.</p>
      </div>
    </header>

    <div class="peladas-grid">
      <section class="primary-column">
        <ion-card class="feature-card">
          <ion-card-content>
            <div class="section-kicker"><ion-icon :icon="footballOutline" /> SUAS PELADAS</div>
            <h2>Lista de peladas</h2>
            <ion-spinner v-if="isLoading" />
            <p v-else-if="peladas.length === 0" class="muted">Você ainda não faz parte de nenhuma pelada.</p>
            <ion-list v-else lines="none" class="peladas-list">
              <ion-item
                v-for="pelada in peladas"
                :key="pelada.id"
                button
                :detail="true"
                :router-link="`/peladas/${pelada.id}`"
              >
                <ion-label>
                  <h3>{{ pelada.name }}</h3>
                  <p v-if="pelada.schedule">{{ formatSchedule(pelada.schedule) }}</p>
                  <p>Código de convite: {{ pelada.invite_code }}</p>
                </ion-label>
                <ion-button
                  slot="end"
                  fill="clear"
                  size="small"
                  :aria-label="`Compartilhar convite de ${pelada.name}`"
                  @click.stop.prevent="shareInvite(pelada)"
                >
                  <ion-icon slot="icon-only" :icon="shareOutline" />
                </ion-button>
              </ion-item>
            </ion-list>
          </ion-card-content>
        </ion-card>
      </section>

      <aside class="secondary-column">
        <ion-card class="feature-card">
          <ion-card-content>
            <div class="section-kicker"><ion-icon :icon="addCircleOutline" /> NOVA PELADA</div>
            <h2>Criar pelada</h2>
            <form novalidate @submit.prevent="createPelada">
              <div class="field">
                <label for="pelada-new-name">Nome da pelada</label>
                <ion-input
                  id="pelada-new-name"
                  v-model="newPeladaName"
                  fill="outline"
                  placeholder="Pelada dos Amigos"
                />
              </div>
              <ion-button type="submit" expand="block" class="form-action" :disabled="isCreating"
                >Criar pelada</ion-button
              >
            </form>
          </ion-card-content>
        </ion-card>

        <ion-card class="feature-card">
          <ion-card-content>
            <div class="section-kicker"><ion-icon :icon="keyOutline" /> JÁ TEM UM CÓDIGO?</div>
            <h2>Entrar com convite</h2>
            <form novalidate @submit.prevent="joinWithCode">
              <div class="field">
                <label for="pelada-invite-code">Código</label>
                <ion-input id="pelada-invite-code" v-model="inviteCode" fill="outline" placeholder="WXZH4GBS" />
              </div>
              <ion-button type="submit" expand="block" class="form-action" :disabled="isJoining">Entrar</ion-button>
            </form>

            <div v-if="joinCandidates" class="candidates">
              <p class="muted">Encontramos cadastros existentes que podem ser seus. Algum deles é você?</p>
              <ion-item v-for="candidate in joinCandidates" :key="candidate.id" lines="none">
                <ion-label>{{ candidate.name }}</ion-label>
                <ion-badge v-if="!linkRequestedIds.has(candidate.id)" slot="end" color="medium">Sem conta</ion-badge>
                <ion-badge v-else slot="end" color="success">Pedido enviado</ion-badge>
                <ion-button
                  v-if="!linkRequestedIds.has(candidate.id)"
                  slot="end"
                  size="small"
                  fill="outline"
                  :disabled="isLinking === candidate.id"
                  @click="requestLink(candidate)"
                >
                  Esse sou eu
                </ion-button>
              </ion-item>
              <p class="hint">
                Pedir o vínculo envia uma solicitação para o administrador da pelada aprovar — o histórico do jogador só
                passa a ser seu depois dessa aprovação.
              </p>
            </div>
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
.peladas-grid {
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
.peladas-list {
  background: transparent;
  margin-top: 4px;
}
.peladas-list ion-item {
  --background: #f7f9f4;
  --color: #19251d;
  --border-radius: 11px;
  margin-bottom: 10px;
}
.peladas-list ion-item ion-button {
  margin: 0;
  --color: #17633a;
  font-size: 18px;
}
.candidates ion-item {
  --background: #f7f9f4;
  --color: #19251d;
  --border-radius: 11px;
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
.candidates {
  margin-top: 18px;
  border-top: 1px solid #edf0eb;
  padding-top: 14px;
}
.hint {
  color: #68766c;
  font-size: 12px;
  margin-top: 10px;
}
@media (max-width: 950px) {
  .peladas-grid {
    grid-template-columns: 1fr;
  }
}
</style>
