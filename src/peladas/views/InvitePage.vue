<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { IonBadge, IonButton, IonCard, IonCardContent, IonContent, IonPage, IonSpinner } from '@ionic/vue';

import { useAuth } from '../../auth/useAuth';
import { ApiError } from '../../shared/http-errors';
import * as peladasApi from '../api';
import { invitePath } from '../invite-route';
import type { JoinCandidate } from '../types';

const props = defineProps<{ code: string }>();
const router = useRouter();
const { isReady, isAuthenticated, restore, logout } = useAuth();

const pelada = ref<{ id: string; name: string } | null>(null);
const candidates = ref<JoinCandidate[]>([]);
const requestedIds = ref(new Set<string>());
const isLoading = ref(true);
const isJoining = ref(false);
const requestingId = ref<string | null>(null);
const errorMessage = ref('');

async function loadPreview() {
  isLoading.value = true;
  try {
    pelada.value = await peladasApi.previewInvite(props.code);
  } catch (error) {
    errorMessage.value =
      error instanceof ApiError && error.status === 404
        ? 'Este convite não foi encontrado. Confira o link ou peça um novo código ao organizador.'
        : 'Não foi possível carregar o convite. Tente novamente.';
  } finally {
    isLoading.value = false;
  }
}

async function join() {
  if (!pelada.value) return;
  if (!isReady.value) await restore();
  if (!isAuthenticated.value) {
    await router.push({ name: 'Login', query: { redirect: invitePath(props.code) } });
    return;
  }

  isJoining.value = true;
  errorMessage.value = '';
  try {
    const result = await peladasApi.joinPelada(props.code.toUpperCase());
    if (result.status === 'joined') {
      await router.replace({ name: 'PeladaMembers', params: { id: result.membership.pelada_id } });
    } else {
      candidates.value = result.candidates;
    }
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      await logout();
      await router.replace({ name: 'Login', query: { redirect: invitePath(props.code) } });
    } else if (error instanceof ApiError && error.status === 409) {
      const memberships = await peladasApi.listPeladas().catch(() => []);
      if (memberships.some((item) => item.id === pelada.value?.id)) {
        await router.replace({ name: 'PeladaMembers', params: { id: pelada.value.id } });
      } else {
        errorMessage.value = 'Seu vínculo com esta pelada já existe. Peça ao administrador para verificar seu acesso.';
      }
    } else {
      errorMessage.value =
        error instanceof ApiError && error.status === 404
          ? 'Este convite não foi encontrado. Peça um novo código ao organizador.'
          : 'Não foi possível entrar na pelada. Tente novamente.';
    }
  } finally {
    isJoining.value = false;
  }
}

async function requestLink(candidate: JoinCandidate) {
  requestingId.value = candidate.id;
  errorMessage.value = '';
  try {
    await peladasApi.createLinkRequest(candidate.pelada_id, candidate.id);
    requestedIds.value = new Set(requestedIds.value).add(candidate.id);
  } catch (error) {
    errorMessage.value =
      error instanceof ApiError && error.status === 409
        ? 'Já existe um pedido para este cadastro. Aguarde a aprovação do administrador.'
        : 'Não foi possível enviar o pedido de vínculo. Tente novamente.';
  } finally {
    requestingId.value = null;
  }
}

onMounted(loadPreview);
</script>

<template>
  <ion-page>
    <ion-content class="invite-content">
      <div class="invite-layout">
        <span class="eyebrow">CONVITE PARA PELADA</span>
        <ion-card class="feature-card">
          <ion-card-content>
            <ion-spinner v-if="isLoading" />
            <template v-else-if="pelada">
              <h1>{{ pelada.name }}</h1>
              <p>Você recebeu um convite para participar desta pelada.</p>
              <ion-button v-if="candidates.length === 0" :disabled="isJoining" @click="join">
                {{ isJoining ? 'Aguarde...' : 'Entrar na pelada' }}
              </ion-button>
              <div v-else class="candidates">
                <h2>Encontramos um cadastro que pode ser seu</h2>
                <p>Escolha seu cadastro para pedir o vínculo. O administrador precisa aprovar antes de você entrar.</p>
                <div v-for="candidate in candidates" :key="candidate.id" class="candidate">
                  <span>{{ candidate.name }}</span>
                  <ion-badge v-if="requestedIds.has(candidate.id)" color="success">Pedido enviado</ion-badge>
                  <ion-button v-else size="small" :disabled="requestingId !== null" @click="requestLink(candidate)"
                    >Esse sou eu</ion-button
                  >
                </div>
              </div>
              <p v-if="errorMessage" role="alert" class="error">{{ errorMessage }}</p>
            </template>
            <template v-else>
              <h1>Convite indisponível</h1>
              <p role="alert" class="error">{{ errorMessage }}</p>
            </template>
            <ion-button fill="clear" router-link="/peladas">Ver minhas peladas</ion-button>
          </ion-card-content>
        </ion-card>
      </div>
    </ion-content>
  </ion-page>
</template>

<style scoped>
.invite-content {
  --background: #f7f9f4;
}
.invite-layout {
  max-width: 570px;
  margin: 8vh auto;
  padding: 24px;
}
ion-card {
  margin: 14px 0;
}
ion-card-content {
  padding: 28px;
}
h1 {
  margin: 4px 0 10px;
}
p {
  color: #68766c;
}
.error {
  color: #b42318;
}
.candidates {
  border-top: 1px solid #e1e7df;
  margin-top: 22px;
  padding-top: 16px;
}
.candidate {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border-top: 1px solid #edf0eb;
  padding: 8px 0;
}
</style>
