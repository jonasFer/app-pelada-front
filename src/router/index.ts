import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';

import { useAuth } from '../auth/useAuth';
import { getFinanceAccess } from '../finance/api';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/login',
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/AuthPage.vue'),
  },
  {
    path: '/reset-password',
    name: 'ResetPassword',
    component: () => import('../views/ResetPasswordPage.vue'),
  },
  {
    path: '/convite/:code',
    name: 'Convite',
    component: () => import('../peladas/views/InvitePage.vue'),
    props: true,
  },
  {
    path: '/home',
    name: 'Home',
    component: () => import('../views/HomePage.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/peladas',
    name: 'Peladas',
    component: () => import('../peladas/views/PeladasListPage.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/agenda',
    name: 'Agenda',
    component: () => import('../peladas/views/AgendaPage.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/financeiro',
    name: 'Financeiro',
    component: () => import('../finance/views/FinancePage.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/peladas/:id',
    name: 'PeladaMembers',
    component: () => import('../peladas/views/PeladaMembersPage.vue'),
    meta: { requiresAuth: true },
    props: true,
  },
  {
    path: '/peladas/:id/agenda',
    name: 'PeladaSchedule',
    component: () => import('../peladas/views/PeladaSchedulePage.vue'),
    meta: { requiresAuth: true },
    props: true,
  },
  {
    path: '/peladas/:id/configuracoes',
    name: 'PeladaSettings',
    component: () => import('../peladas/views/PeladaSettingsPage.vue'),
    meta: { requiresAuth: true },
    props: true,
  },
  {
    path: '/peladas/:id/rodada',
    name: 'PeladaRound',
    component: () => import('../peladas/views/RodadaPage.vue'),
    meta: { requiresAuth: true },
    props: true,
  },
  {
    path: '/peladas/:id/jogadores/:memberId',
    name: 'PeladaMemberDetail',
    component: () => import('../peladas/views/PeladaMemberDetailPage.vue'),
    meta: { requiresAuth: true },
    props: true,
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

router.beforeEach(async (to) => {
  const { isReady, isAuthenticated, restore } = useAuth();
  if (!isReady.value) await restore();

  if (to.meta.requiresAuth && !isAuthenticated.value) {
    return { name: 'Login' };
  }
  if (to.name === 'Login' && isAuthenticated.value) {
    return { name: 'Home' };
  }
  if (to.name === 'Financeiro') {
    try {
      if (!(await getFinanceAccess()).has_admin_access) return { name: 'Home' };
    } catch {
      return { name: 'Home' };
    }
  }
  return true;
});

export default router;
