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
  IonNote,
  IonPage,
  IonPopover,
  IonSplitPane,
  IonTitle,
  IonToolbar,
} from '@ionic/vue';
import { calendarOutline, cashOutline, footballOutline, gridOutline, logOutOutline, timeOutline } from 'ionicons/icons';

import { useAuth } from '../../auth/useAuth';
import { getFinanceAccess } from '../../finance/api';
import { token } from '../session';
import { initialsFor } from '../utils/initials';

const router = useRouter();
const route = useRoute();
const { currentUserName, logout } = useAuth();
const canSeeFinance = ref(false);

const navItems = [
  { label: 'Início', icon: gridOutline, routeName: 'Home' },
  { label: 'Peladas', icon: footballOutline, routeName: 'Peladas' },
  { label: 'Agenda', icon: calendarOutline, routeName: 'Agenda' },
  { label: 'Histórico', icon: timeOutline, disabled: true },
  { label: 'Financeiro', icon: cashOutline, routeName: 'Financeiro' },
];
const visibleNavItems = computed(() =>
  navItems.filter((item) => item.routeName !== 'Financeiro' || canSeeFinance.value),
);

watch(
  token,
  async (value) => {
    canSeeFinance.value = false;
    if (!value) return;
    try {
      canSeeFinance.value = (await getFinanceAccess()).has_admin_access;
    } catch {
      canSeeFinance.value = false;
    }
  },
  { immediate: true },
);

const displayName = computed(() => currentUserName.value ?? 'Minha conta');
const profilePopover = ref<InstanceType<typeof IonPopover> | null>(null);

const routeToLabel: Record<string, string> = {
  Home: 'Início',
  Peladas: 'Peladas',
  PeladaMembers: 'Peladas',
  PeladaMemberDetail: 'Peladas',
  Agenda: 'Agenda',
  Financeiro: 'Financeiro',
  PeladaSchedule: 'Agenda',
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
  if (item.disabled) return;
  if (item.routeName) {
    router.push({ name: item.routeName });
    return;
  }
  manualSelection.value = item.label;
}

async function handleLogout() {
  await profilePopover.value?.$el.dismiss();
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
                v-for="item in visibleNavItems"
                :key="item.label"
                :button="!item.disabled"
                :disabled="item.disabled"
                :detail="false"
                :class="{ selected: selected === item.label }"
                @click="selectItem(item)"
              >
                <ion-icon slot="start" :icon="item.icon" />
                <ion-label>{{ item.label }}</ion-label>
                <ion-note v-if="item.disabled" slot="end">Em breve</ion-note>
              </ion-item>
            </ion-list>
            <div class="sidebar-bottom">
              <button id="profile-trigger" type="button" class="profile">
                <div class="avatar">{{ initialsFor(displayName) }}</div>
                <div>
                  <strong>{{ displayName }}</strong><small>Clique para sair</small>
                </div>
              </button>
              <ion-popover
                ref="profilePopover"
                trigger="profile-trigger"
                trigger-action="click"
                side="top"
                alignment="start"
              >
                <ion-content>
                  <ion-list lines="none">
                    <ion-item button :detail="false" @click="handleLogout">
                      <ion-icon slot="start" :icon="logOutOutline" />
                      <ion-label>Sair</ion-label>
                    </ion-item>
                  </ion-list>
                </ion-content>
              </ion-popover>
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
