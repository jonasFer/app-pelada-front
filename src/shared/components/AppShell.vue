<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonMenu,
  IonMenuButton,
  IonPage,
  IonSplitPane,
  IonTitle,
  IonToolbar,
} from '@ionic/vue';
import {
  calendarOutline,
  cashOutline,
  footballOutline,
  gridOutline,
  logOutOutline,
  peopleOutline,
  statsChartOutline,
  timeOutline,
} from 'ionicons/icons';

import { useAuth } from '../../auth/useAuth';

const router = useRouter();
const route = useRoute();
const { logout } = useAuth();

const navItems = [
  { label: 'Início', icon: gridOutline, routeName: 'Home' },
  { label: 'Peladas', icon: footballOutline, routeName: 'Peladas' },
  { label: 'Agenda', icon: calendarOutline },
  { label: 'Presença', icon: peopleOutline },
  { label: 'Times', icon: statsChartOutline },
  { label: 'Histórico', icon: timeOutline },
  { label: 'Financeiro', icon: cashOutline },
];

const routeToLabel: Record<string, string> = {
  Home: 'Início',
  Peladas: 'Peladas',
  PeladaMembers: 'Peladas',
  PeladaMemberDetail: 'Peladas',
};

const manualSelection = ref<string | null>(null);
const selected = computed(() => manualSelection.value ?? routeToLabel[String(route.name ?? '')] ?? 'Início');

watch(
  () => route.name,
  () => {
    manualSelection.value = null;
  },
);

function selectItem(item: (typeof navItems)[number]) {
  if (item.routeName) {
    router.push({ name: item.routeName });
    return;
  }
  manualSelection.value = item.label;
}

async function handleLogout() {
  await logout();
  router.replace({ name: 'Login' });
}
</script>

<template>
  <ion-page>
    <ion-split-pane content-id="app-content" when="md">
      <ion-menu menu-id="app-menu" content-id="app-content" type="overlay">
        <ion-content class="menu-content">
          <div class="sidebar">
            <div class="brand">
              <span class="brand-mark"><ion-icon :icon="footballOutline" /></span>
              <span>Gira <em>Pelada</em></span>
            </div>
            <div class="menu-caption">MENU PRINCIPAL</div>
            <ion-list lines="none" class="menu-list">
              <ion-item
                v-for="item in navItems"
                :key="item.label"
                button
                :detail="false"
                :class="{ selected: selected === item.label }"
                @click="selectItem(item)"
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
      <ion-page id="app-content" class="main-page">
        <ion-header class="mobile-header">
          <ion-toolbar>
            <ion-buttons slot="start"><ion-menu-button menu="app-menu" /></ion-buttons>
            <ion-title>Gira Pelada</ion-title>
          </ion-toolbar>
        </ion-header>
        <ion-content class="main-content">
          <div class="page-layout">
            <slot />
          </div>
          <slot name="overlays" />
        </ion-content>
      </ion-page>
    </ion-split-pane>
  </ion-page>
</template>
