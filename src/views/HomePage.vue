<script setup lang="ts">
import { computed, ref } from 'vue';
import { IonButton, IonCard, IonCardContent, IonChip, IonIcon, IonSelect, IonSelectOption, IonToast } from '@ionic/vue';
import {
  calendarOutline,
  cashOutline,
  checkmarkCircleOutline,
  peopleOutline,
  statsChartOutline,
  trophyOutline,
} from 'ionicons/icons';

import AppShell from '../shared/components/AppShell.vue';
import { peladasMock } from '../home/mock';

const selectedPeladaId = ref(peladasMock[0]!.id);
const presence = ref<Record<string, boolean>>({ central: false, praia: true });
const toastOpen = ref(false);
const toastMessage = ref('');
const pelada = computed(() => peladasMock.find((item) => item.id === selectedPeladaId.value)!);
const confirmedCount = computed(() => pelada.value.next.confirmed + (presence.value[pelada.value.id] ? 1 : 0));
const isPresent = computed(() => Boolean(presence.value[pelada.value.id]));

function showMockNotice(message: string) {
  toastMessage.value = message;
  toastOpen.value = true;
}

function togglePresence() {
  presence.value[pelada.value.id] = !isPresent.value;
  showMockNotice('Presença atualizada apenas nesta demonstração.');
}
</script>

<template>
  <app-shell>
    <header class="page-heading">
      <div>
        <span class="eyebrow">VISÃO GERAL</span>
        <h1>Olá, Fernandes! <span aria-hidden="true">👋</span></h1>
        <p>Veja o que acontece na sua pelada e o que precisa da sua atenção.</p>
      </div>
      <div class="pelada-picker">
        <label for="pelada-select">Sua pelada</label>
        <ion-select id="pelada-select" v-model="selectedPeladaId" interface="popover" aria-label="Selecionar pelada">
          <ion-select-option v-for="item in peladasMock" :key="item.id" :value="item.id">
            {{ item.name }}
          </ion-select-option>
        </ion-select>
      </div>
    </header>

    <div class="demo-note">Dados de demonstração · sem conexão com a API</div>
    <div class="home-grid">
      <section class="primary-column">
        <ion-card class="feature-card next-card">
          <ion-card-content>
            <div class="card-top">
              <div class="section-kicker"><ion-icon :icon="calendarOutline" /> PRÓXIMA PELADA</div>
              <ion-chip color="success">{{ pelada.role }}</ion-chip>
            </div>
            <h2>{{ pelada.name }}</h2>
            <div class="event-details">
              <div>
                <strong>{{ pelada.next.day }}</strong><span>{{ pelada.next.time }}</span>
              </div>
              <div>
                <strong>Local</strong><span>{{ pelada.next.place }}</span>
              </div>
            </div>
            <div class="attendance">
              <div>
                <strong>{{ confirmedCount }} de {{ pelada.next.capacity }}</strong> confirmados
                <span>· {{ Math.max(0, pelada.next.capacity - confirmedCount) }} vagas restantes</span>
              </div>
              <div class="attendance-track">
                <span :style="{ width: (confirmedCount / pelada.next.capacity) * 100 + '%' }" />
              </div>
            </div>
            <div class="next-actions">
              <ion-button v-if="!isPresent" @click="togglePresence">Confirmar presença</ion-button>
              <ion-button v-else fill="outline" @click="togglePresence">Cancelar presença</ion-button>
              <span :class="isPresent ? 'presence-ok' : 'presence-pending'">
                {{ isPresent ? 'Sua presença está confirmada' : 'Você ainda não respondeu' }}
              </span>
            </div>
          </ion-card-content>
        </ion-card>

        <ion-card class="feature-card last-card">
          <ion-card-content>
            <div class="card-top">
              <div class="section-kicker"><ion-icon :icon="trophyOutline" /> ÚLTIMA PELADA</div>
              <span class="muted">{{ pelada.last.day }}</span>
            </div>
            <h2>Como foi o último jogo</h2>
            <div class="last-summary">
              <div class="last-score">
                <small>ÚLTIMA PARTIDA</small><strong>{{ pelada.last.score }}</strong
                ><span>Time Verde × Time Branco</span>
              </div>
              <div class="last-stats">
                <div>
                  <strong>{{ pelada.last.matchCount }}</strong><span>partidas</span>
                </div>
                <div>
                  <strong>{{ pelada.last.goalCount }}</strong><span>gols</span>
                </div>
                <div>
                  <strong>{{ pelada.last.highlight }}</strong><span>destaque</span>
                </div>
              </div>
            </div>
            <button
              class="text-link"
              type="button"
              @click="showMockNotice('O histórico será aberto quando essa seção for criada.')"
            >
              Ver histórico completo <span aria-hidden="true">→</span>
            </button>
          </ion-card-content>
        </ion-card>
      </section>

      <aside class="secondary-column">
        <ion-card class="feature-card alerts-card">
          <ion-card-content>
            <div class="section-kicker">PRECISA DA SUA ATENÇÃO</div>
            <h2>Seus avisos</h2>
            <div v-if="!isPresent" class="notice notice-amber">
              <ion-icon :icon="calendarOutline" />
              <div>
                <strong>Confirme sua presença</strong
                ><span>O organizador já está montando a lista da próxima pelada.</span>
              </div>
            </div>
            <div v-if="pelada.monthlyFeePending" class="notice notice-green">
              <ion-icon :icon="cashOutline" />
              <div><strong>Mensalidade em aberto</strong><span>Confira o pagamento deste mês no financeiro.</span></div>
            </div>
            <div v-if="isPresent && !pelada.monthlyFeePending" class="notice notice-green">
              <ion-icon :icon="checkmarkCircleOutline" />
              <div><strong>Tudo em dia</strong><span>Nenhuma pendência para esta pelada.</span></div>
            </div>
          </ion-card-content>
        </ion-card>

        <ion-card class="feature-card shortcuts-card">
          <ion-card-content>
            <div class="section-kicker">ACESSO RÁPIDO</div>
            <h2>Ir direto ao ponto</h2>
            <button type="button" @click="showMockNotice('A lista de presença será criada na próxima etapa.')">
              <ion-icon :icon="peopleOutline" /><span>Lista de presença</span><b>→</b>
            </button>
            <button type="button" @click="showMockNotice('A tela de times será criada na próxima etapa.')">
              <ion-icon :icon="statsChartOutline" /><span>Times da rodada</span><b>→</b>
            </button>
            <button type="button" @click="showMockNotice('A área financeira será criada na próxima etapa.')">
              <ion-icon :icon="cashOutline" /><span>Financeiro</span><b>→</b>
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
.last-summary {
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  gap: 14px;
}
.last-score {
  padding: 18px;
  background: #f7f9f4;
  border-radius: 12px;
  text-align: center;
}
.last-score small,
.last-score span {
  display: block;
  font-size: 11px;
  color: #68766c;
}
.last-score strong {
  display: block;
  font-size: 42px;
  letter-spacing: -2px;
  color: #17633a;
  line-height: 1.2;
  margin: 8px 0;
}
.last-stats {
  display: grid;
  gap: 10px;
}
.last-stats > div {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  border-bottom: 1px solid #edf0eb;
  font-size: 13px;
}
.last-stats strong {
  color: #19251d;
}
.last-stats span {
  color: #68766c;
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
  .event-details,
  .last-summary {
    grid-template-columns: 1fr;
  }
}
</style>
