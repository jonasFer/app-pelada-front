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
  IonToggle,
  onIonViewWillEnter,
} from '@ionic/vue';
import { arrowBackOutline, idCardOutline } from 'ionicons/icons';

import AppShell from '../../shared/components/AppShell.vue';
import PositionsSelect from '../../shared/components/PositionsSelect.vue';
import StarRating from '../../shared/components/StarRating.vue';
import { initialsFor } from '../../shared/utils/initials';
import * as peladasApi from '../api';
import type { Member } from '../types';

const props = defineProps<{ id: string; memberId: string }>();
const router = useRouter();

const member = ref<Member | null>(null);
const isLoading = ref(true);
const isSubmitting = ref(false);

const preferredPositions = ref<string[]>([]);
const skillRating = ref<number | null>(null);
const isMonthlyMember = ref(false);

const toastMessage = ref('');
const toastOpen = ref(false);

const initials = computed(() => (member.value ? initialsFor(member.value.name) : ''));

function notify(message: string) {
  toastMessage.value = message;
  toastOpen.value = true;
}

async function loadMember() {
  isLoading.value = true;
  try {
    const members = await peladasApi.listMembers(props.id);
    const found = members.find((m) => m.id === props.memberId) ?? null;
    if (!found) {
      notify('Jogador não encontrado.');
      router.replace({ name: 'PeladaMembers', params: { id: props.id } });
      return;
    }
    member.value = found;
    preferredPositions.value = found.preferred_positions;
    skillRating.value = found.skill_rating;
    isMonthlyMember.value = found.is_monthly_member;
  } catch {
    notify('Não foi possível carregar os dados do jogador.');
  } finally {
    isLoading.value = false;
  }
}

async function saveDetails() {
  if (!member.value) return;
  isSubmitting.value = true;
  try {
    const updated = await peladasApi.updateMember(props.id, member.value.id, {
      preferred_positions: preferredPositions.value,
      skill_rating: skillRating.value ?? undefined,
      is_monthly_member: isMonthlyMember.value,
    });
    member.value = updated;
    notify('Dados atualizados.');
  } catch {
    notify('Não foi possível salvar. Tente novamente.');
  } finally {
    isSubmitting.value = false;
  }
}

async function toggleStatus() {
  if (!member.value) return;
  const nextStatus = member.value.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
  try {
    member.value = await peladasApi.updateMember(props.id, member.value.id, { status: nextStatus });
  } catch {
    notify('Não foi possível atualizar o status do jogador.');
  }
}

onIonViewWillEnter(loadMember);
</script>

<template>
  <app-shell>
    <header class="page-heading">
      <div>
        <button class="back-link" type="button" @click="router.push({ name: 'PeladaMembers', params: { id } })">
          <ion-icon :icon="arrowBackOutline" /> Jogadores
        </button>
        <span class="eyebrow">FICHA DO JOGADOR</span>
        <h1>{{ member?.name ?? 'Jogador' }}</h1>
        <p>Dados do jogador nesta pelada. Posição e notas podem ser diferentes em cada pelada que ele participa.</p>
      </div>
    </header>

    <ion-spinner v-if="isLoading" />

    <div v-else-if="member" class="detail-grid">
      <section class="primary-column">
        <ion-card class="feature-card">
          <ion-card-content>
            <div class="profile-header">
              <div class="avatar">{{ initials }}</div>
              <div>
                <h2>{{ member.name }}</h2>
                <div class="badges">
                  <ion-badge color="success">{{ member.role }}</ion-badge>
                  <ion-badge v-if="!member.user_id" color="medium">Sem conta</ion-badge>
                  <ion-badge v-if="member.status === 'INACTIVE'" color="warning">Inativo</ion-badge>
                </div>
              </div>
            </div>

            <dl class="contact-info">
              <div>
                <dt>Telefone</dt>
                <dd>{{ member.phone || '—' }}</dd>
              </div>
              <div>
                <dt>E-mail</dt>
                <dd>{{ member.email || '—' }}</dd>
              </div>
              <div>
                <dt>Cadastrado em</dt>
                <dd>{{ new Date(member.created_at).toLocaleDateString('pt-BR') }}</dd>
              </div>
            </dl>

            <ion-button fill="outline" color="medium" @click="toggleStatus">
              {{ member.status === 'ACTIVE' ? 'Inativar jogador nesta pelada' : 'Reativar jogador nesta pelada' }}
            </ion-button>
          </ion-card-content>
        </ion-card>
      </section>

      <aside class="secondary-column">
        <ion-card class="feature-card">
          <ion-card-content>
            <div class="section-kicker"><ion-icon :icon="idCardOutline" /> NESTA PELADA</div>
            <h2>Posição e nota</h2>
            <form novalidate @submit.prevent="saveDetails">
              <div class="field">
                <label>Posições preferidas</label>
                <positions-select v-model="preferredPositions" />
              </div>
              <div class="field">
                <label>Nota de habilidade</label>
                <star-rating v-model="skillRating" />
                <p class="rating-hint">Clique numa estrela para avaliar — meia estrela na metade esquerda do ícone.</p>
              </div>
              <div class="field">
                <ion-toggle v-model="isMonthlyMember" justify="space-between">Mensalista</ion-toggle>
              </div>
              <ion-button type="submit" expand="block" class="form-action" :disabled="isSubmitting">Salvar</ion-button>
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
.detail-grid {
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
.profile-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}
.profile-header h2 {
  margin: 0 0 6px;
}
.avatar {
  width: 64px;
  height: 64px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #dce9d7;
  color: #17633a;
  font-size: 22px;
  font-weight: 800;
}
.badges {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.contact-info {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
  margin: 0 0 20px;
  padding: 16px;
  background: #f7f9f4;
  border-radius: 11px;
}
.contact-info dt {
  font-size: 11px;
  letter-spacing: 0.5px;
  font-weight: 800;
  color: #8a988d;
}
.contact-info dd {
  margin: 4px 0 0;
  font-size: 14px;
  color: #19251d;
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
.rating-hint {
  margin: 6px 0 0;
  font-size: 11px;
  color: #8a988d;
}
@media (max-width: 950px) {
  .detail-grid {
    grid-template-columns: 1fr;
  }
  .contact-info {
    grid-template-columns: 1fr;
  }
}
</style>
