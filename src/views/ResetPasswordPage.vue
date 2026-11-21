<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { IonButton, IonContent, IonInput, IonPage, IonToast } from '@ionic/vue';

import { useAuth } from '../auth/useAuth';
import { ApiError } from '../shared/http-errors';

const route = useRoute();
const router = useRouter();
const { resetPassword } = useAuth();

const token = String(route.query.token ?? '');
const newPassword = ref('');
const confirmPassword = ref('');
const isSubmitting = ref(false);
const toastMessage = ref('');
const toastOpen = ref(false);

function notify(message: string) {
  toastMessage.value = message;
  toastOpen.value = true;
}

async function submit() {
  if (!token) return notify('Link de recuperação inválido.');
  if (newPassword.value.length < 8) return notify('A senha deve ter pelo menos 8 caracteres.');
  if (newPassword.value !== confirmPassword.value) return notify('As senhas não conferem.');

  isSubmitting.value = true;
  try {
    await resetPassword({ token, new_password: newPassword.value });
    notify('Senha alterada com sucesso. Faça login novamente.');
    router.replace({ name: 'Login' });
  } catch (error) {
    if (error instanceof ApiError && error.status === 400) {
      notify('Link de recuperação inválido ou expirado.');
    } else if (error instanceof ApiError && error.status === 422) {
      notify(error.message);
    } else {
      notify('Não foi possível alterar a senha. Tente novamente.');
    }
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<template>
  <ion-page>
    <ion-content class="ion-padding">
      <h1>Nova senha</h1>
      <form novalidate @submit.prevent="submit">
        <ion-input
          v-model="newPassword"
          type="password"
          label="Nova senha"
          label-placement="stacked"
          fill="outline"
          autocomplete="new-password"
        />
        <ion-input
          v-model="confirmPassword"
          type="password"
          label="Confirme a nova senha"
          label-placement="stacked"
          fill="outline"
          autocomplete="new-password"
        />
        <ion-button type="submit" expand="block" :disabled="isSubmitting">Alterar senha</ion-button>
      </form>
      <ion-toast :is-open="toastOpen" :message="toastMessage" :duration="3500" @didDismiss="toastOpen = false" />
    </ion-content>
  </ion-page>
</template>
