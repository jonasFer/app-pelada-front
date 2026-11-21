<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import {
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonChip,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonMenu,
  IonMenuButton,
  IonPage,
  IonSelect,
  IonSelectOption,
  IonSplitPane,
  IonTitle,
  IonToast,
  IonToolbar,
} from '@ionic/vue';
import {
  calendarOutline,
  checkmarkCircleOutline,
  cashOutline,
  footballOutline,
  gridOutline,
  logOutOutline,
  peopleOutline,
  statsChartOutline,
  timeOutline,
  trophyOutline,
} from 'ionicons/icons';
import { peladasMock } from '../home/mock';
import { useAuth } from '../auth/useAuth';

const router = useRouter();
const { logout } = useAuth();

async function handleLogout() {
  await logout();
  router.replace({ name: 'Login' });
}

function selectItem(label: string) {
  selected.value = label;
  if (label === 'Peladas') {
    router.push({ name: 'Peladas' });
  }
}
const selected = ref('Início');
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
const items = [
  { label: 'Início', icon: gridOutline },
  { label: 'Peladas', icon: footballOutline },
  { label: 'Agenda', icon: calendarOutline },
  { label: 'Presença', icon: peopleOutline },
  { label: 'Times', icon: statsChartOutline },
  { label: 'Histórico', icon: timeOutline },
  { label: 'Financeiro', icon: cashOutline },
];
</script>

<template>
  <ion-page>
    <ion-split-pane content-id="home-content" when="md">
      <ion-menu menu-id="home-menu" content-id="home-content" type="overlay">
        <ion-content class="menu-content">
          <div class="sidebar">
            <div class="brand">
              <span class="brand-mark"><ion-icon :icon="footballOutline" /></span>
              <span>Gira <em>Pelada</em></span>
            </div>
            <div class="menu-caption">MENU PRINCIPAL</div>
            <ion-list lines="none" class="menu-list">
              <ion-item
                v-for="item in items"
                :key="item.label"
                button
                :detail="false"
                :class="{ selected: selected === item.label }"
                @click="selectItem(item.label)"
              >
                <ion-icon slot="start" :icon="item.icon" />
                <ion-label>{{ item.label }}</ion-label>
              </ion-item>
            </ion-list>
            <div class="sidebar-bottom">
              <ion-item button lines="none" :detail="false" @click="handleLogout">
                <ion-icon slot="start" :icon="logOutOutline" />
                <ion-label>Sair</ion-label>
              </ion-item>
              <div class="profile">
                <div class="avatar">GP</div>
                <div><strong>Gira Pelada</strong><small>Área do usuário</small></div>
              </div>
            </div>
          </div>
        </ion-content>
      </ion-menu>
      <ion-page id="home-content" class="main-page">
        <ion-header class="mobile-header">
          <ion-toolbar>
            <ion-buttons slot="start"><ion-menu-button menu="home-menu" /></ion-buttons>
            <ion-title>Gira Pelada</ion-title>
          </ion-toolbar>
        </ion-header>
        <ion-content class="main-content">
          <div class="home-layout">
            <header class="home-heading">
              <div>
                <span class="eyebrow">VISÃO GERAL</span>
                <h1>Olá, Fernandes! <span aria-hidden="true">👋</span></h1>
                <p>Veja o que acontece na sua pelada e o que precisa da sua atenção.</p>
              </div>
              <div class="pelada-picker">
                <label for="pelada-select">Sua pelada</label>
                <ion-select
                  id="pelada-select"
                  v-model="selectedPeladaId"
                  interface="popover"
                  aria-label="Selecionar pelada"
                >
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
                      <div>
                        <strong>Mensalidade em aberto</strong><span>Confira o pagamento deste mês no financeiro.</span>
                      </div>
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
          </div>
          <ion-toast
            :is-open="toastOpen"
            :message="toastMessage"
            :duration="3000"
            position="bottom"
            @didDismiss="toastOpen = false"
          />
        </ion-content>
      </ion-page>
    </ion-split-pane>
  </ion-page>
</template>

<style scoped>
ion-split-pane {
  --side-width: 260px;
  --side-max-width: 260px;
  --border: 0;
}
.menu-content {
  --background: #fff;
}
.sidebar {
  min-height: 100%;
  display: flex;
  flex-direction: column;
  padding: 28px 15px 18px;
  border-right: 1px solid #e1e7df;
}
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 12px;
  color: #19251d;
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.5px;
  white-space: nowrap;
}
.brand em {
  color: #17633a;
  font-style: normal;
}
.brand-mark {
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  border-radius: 10px;
  background: #dbf27e;
  color: #17633a;
  font-size: 22px;
}
.menu-caption {
  margin: 45px 15px 12px;
  color: #8a988d;
  font-size: 10px;
  letter-spacing: 1.5px;
  font-weight: 800;
}
.menu-list {
  background: transparent;
  padding: 0;
}
.menu-list ion-item,
.sidebar-bottom ion-item {
  --background: transparent;
  --color: #607064;
  --padding-start: 14px;
  --min-height: 46px;
  --border-radius: 10px;
  margin: 3px 0;
  font-size: 14px;
  font-weight: 650;
}
.menu-list ion-item:hover,
.sidebar-bottom ion-item:hover {
  --background: #f4f8f1;
}
.menu-list ion-item.selected {
  --background: #edf4e8;
  --color: #17633a;
  font-weight: 750;
}
.menu-list ion-icon,
.sidebar-bottom ion-icon {
  font-size: 19px;
  margin-right: 13px;
}
.sidebar-bottom {
  margin-top: auto;
}
.profile {
  display: flex;
  align-items: center;
  gap: 11px;
  border-top: 1px solid #e1e7df;
  margin-top: 14px;
  padding: 18px 12px 0;
}
.avatar {
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #dce9d7;
  color: #17633a;
  font-size: 12px;
  font-weight: 800;
}
.profile strong,
.profile small {
  display: block;
}
.profile strong {
  font-size: 13px;
}
.profile small {
  color: #8a988d;
  font-size: 11px;
}
.main-page,
.main-content {
  --background: #f5f7f2;
  background: #f5f7f2;
}
.mobile-header {
  display: none;
}
.mobile-header ion-toolbar {
  --background: #fff;
  --color: #19251d;
  --border-color: #e1e7df;
}
.mobile-header ion-menu-button {
  --color: #17633a;
}
.home-layout {
  max-width: 1200px;
  margin: 0 auto;
  padding: 34px clamp(18px, 4vw, 54px) 52px;
  color: #19251d;
}
.home-heading {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 24px;
}
.eyebrow,
.section-kicker {
  font-size: 11px;
  letter-spacing: 1.2px;
  font-weight: 800;
  color: #17633a;
}
.home-heading h1 {
  font-size: clamp(28px, 3vw, 38px);
  letter-spacing: -1.3px;
  margin: 7px 0;
}
.home-heading p {
  font-size: 14px;
  color: #68766c;
  margin: 0;
}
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
.demo-note {
  display: inline-block;
  margin: 22px 0 16px;
  padding: 6px 10px;
  border-radius: 7px;
  background: #e9ede6;
  color: #68766c;
  font-size: 11px;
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
.feature-card {
  margin: 0;
  border: 1px solid #e1e7df;
  border-radius: 17px;
  box-shadow: 0 8px 24px #1b321008;
  --background: #fff;
}
.feature-card ion-card-content {
  padding: 23px;
}
.feature-card h2 {
  font-size: 20px;
  letter-spacing: -0.4px;
  margin: 10px 0 18px;
  color: #19251d;
}
.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.card-top ion-chip {
  margin: 0;
  font-size: 11px;
}
.section-kicker {
  display: flex;
  align-items: center;
  gap: 7px;
}
.section-kicker ion-icon {
  font-size: 16px;
}
.muted {
  font-size: 12px;
  color: #8a988d;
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
.text-link {
  border: 0;
  background: transparent;
  color: #17633a;
  font: inherit;
  font-size: 13px;
  font-weight: 750;
  padding: 0;
  margin-top: 20px;
  cursor: pointer;
}
.text-link span {
  margin-left: 6px;
}
.alerts-card h2,
.shortcuts-card h2 {
  font-size: 18px;
  margin: 9px 0 17px;
}
.notice {
  display: flex;
  gap: 11px;
  padding: 13px;
  border-radius: 11px;
  margin-top: 10px;
}
.notice ion-icon {
  font-size: 20px;
  flex: none;
}
.notice strong,
.notice span {
  display: block;
}
.notice strong {
  font-size: 13px;
}
.notice span {
  font-size: 12px;
  line-height: 1.45;
  margin-top: 3px;
  color: #68766c;
}
.notice-amber {
  background: #fff7e9;
  color: #9b6b26;
}
.notice-green {
  background: #edf4e8;
  color: #17633a;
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
  .home-layout {
    padding: 22px 16px 40px;
  }
  .home-heading {
    align-items: stretch;
    flex-direction: column;
  }
  .pelada-picker {
    width: 100%;
  }
  .secondary-column,
  .event-details,
  .last-summary {
    grid-template-columns: 1fr;
  }
  .feature-card ion-card-content {
    padding: 18px;
  }
  .home-heading h1 {
    font-size: 30px;
  }
}
@media (max-width: 767px) {
  .mobile-header {
    display: block;
  }
  .sidebar {
    border-right: 0;
  }
}
</style>
