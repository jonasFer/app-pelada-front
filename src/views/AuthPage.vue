<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { IonButton, IonContent, IonIcon, IonInput, IonPage, IonToast } from '@ionic/vue';
import { eyeOffOutline, eyeOutline, footballOutline } from 'ionicons/icons';

import { useAuth } from '../auth/useAuth';
import { ApiError } from '../shared/http-errors';
import { safeInviteRedirect } from '../peladas/invite-route';

type Mode = 'login' | 'signup';
const router = useRouter();
const route = useRoute();
const { login, register, forgotPassword } = useAuth();

const mode = ref<Mode>('login');
const name = ref('');
const email = ref('');
const password = ref('');
const confirmPassword = ref('');
const showPassword = ref(false);
const isSubmitting = ref(false);
const toastMessage = ref('');
const toastOpen = ref(false);
const isSignup = computed(() => mode.value === 'signup');

function switchMode(next: Mode) {
  mode.value = next;
  password.value = '';
  confirmPassword.value = '';
  showPassword.value = false;
}

function notify(message: string) {
  toastMessage.value = message;
  toastOpen.value = true;
}

function messageForError(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    if (error.status === 401) return 'E-mail ou senha incorretos.';
    if (error.status === 409) return 'Este e-mail já está cadastrado.';
    return error.message || fallback;
  }
  return fallback;
}

async function submit() {
  if (isSignup.value && !name.value.trim()) return notify('Informe seu nome.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) return notify('Informe um e-mail válido.');
  if (password.value.length < 8) return notify('A senha deve ter pelo menos 8 caracteres.');
  if (isSignup.value && password.value !== confirmPassword.value) return notify('As senhas não conferem.');

  isSubmitting.value = true;
  try {
    if (isSignup.value) {
      await register(name.value.trim(), email.value.trim(), password.value);
    } else {
      await login(email.value.trim(), password.value);
    }
    router.replace(safeInviteRedirect(route.query.redirect) ?? { name: 'Home' });
  } catch (error) {
    notify(messageForError(error, 'Não foi possível concluir. Tente novamente.'));
  } finally {
    isSubmitting.value = false;
  }
}

async function requestPasswordReset() {
  const trimmedEmail = email.value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    return notify('Informe seu e-mail no campo acima para recuperar a senha.');
  }
  try {
    await forgotPassword({ email: trimmedEmail });
  } catch {
    // mensagem é sempre genérica, mesmo em caso de erro, para não revelar se o email existe
  }
  notify('Se o e-mail existir, você receberá instruções para redefinir a senha.');
}
</script>

<template>
  <ion-page>
    <ion-content :fullscreen="true" class="auth-content">
      <div class="layout">
        <section class="intro" aria-label="Gira Pelada">
          <div class="brand">
            <span class="brand-mark"><ion-icon :icon="footballOutline" /></span><span>Gira <em>Pelada</em></span>
          </div>
          <div class="intro-copy">
            <span class="eyebrow">A PELADA COMEÇA AQUI</span>
            <h1>Seu time dentro<br />e fora de campo.</h1>
            <p>Organize jogadores, confirme presenças e acompanhe cada partida em um só lugar.</p>
            <div class="features">
              <span>✓ Presença sem confusão</span><span>✓ Times equilibrados</span><span>✓ História da pelada</span>
            </div>
          </div>
          <div class="field-lines" aria-hidden="true"><div class="center-circle" /></div>
        </section>

        <main class="form-side">
          <div class="form-shell">
            <div class="mobile-brand">
              <span class="brand-mark"><ion-icon :icon="footballOutline" /></span><span>Gira <em>Pelada</em></span>
            </div>
            <div class="eyebrow">BEM-VINDO AO GIRA PELADA</div>
            <h2>{{ isSignup ? 'Crie sua conta' : 'Entre em campo' }}</h2>
            <p class="description">
              {{
                isSignup
                  ? 'Comece a organizar sua pelada em poucos passos.'
                  : 'Acesse sua pelada e veja o que está acontecendo.'
              }}
            </p>

            <div class="mode-tabs" role="tablist" aria-label="Acesso">
              <button
                type="button"
                role="tab"
                :aria-selected="!isSignup"
                :class="{ active: !isSignup }"
                @click="switchMode('login')"
              >
                Entrar
              </button>
              <button
                type="button"
                role="tab"
                :aria-selected="isSignup"
                :class="{ active: isSignup }"
                @click="switchMode('signup')"
              >
                Criar conta
              </button>
            </div>

            <form novalidate @submit.prevent="submit">
              <div v-if="isSignup" class="field">
                <label for="auth-name">Seu nome</label
                ><ion-input
                  id="auth-name"
                  v-model="name"
                  fill="outline"
                  placeholder="Como podemos chamar você?"
                  autocomplete="name"
                />
              </div>
              <div class="field">
                <label for="auth-email">E-mail</label
                ><ion-input
                  id="auth-email"
                  v-model="email"
                  type="email"
                  inputmode="email"
                  fill="outline"
                  placeholder="voce@exemplo.com"
                  autocomplete="email"
                />
              </div>
              <div class="field">
                <label for="auth-password">Senha</label>
                <div class="password-field">
                  <ion-input
                    id="auth-password"
                    v-model="password"
                    :type="showPassword ? 'text' : 'password'"
                    fill="outline"
                    :placeholder="isSignup ? 'Mínimo de 8 caracteres' : 'Sua senha'"
                    :autocomplete="isSignup ? 'new-password' : 'current-password'"
                  /><button
                    type="button"
                    class="show-password"
                    :aria-label="showPassword ? 'Ocultar senha' : 'Mostrar senha'"
                    @click="showPassword = !showPassword"
                  >
                    <ion-icon :icon="showPassword ? eyeOffOutline : eyeOutline" />
                  </button>
                </div>
              </div>
              <div v-if="isSignup" class="field">
                <label for="auth-confirm">Confirme a senha</label
                ><ion-input
                  id="auth-confirm"
                  v-model="confirmPassword"
                  :type="showPassword ? 'text' : 'password'"
                  fill="outline"
                  placeholder="Digite a senha novamente"
                  autocomplete="new-password"
                />
              </div>
              <button v-else type="button" class="forgot" @click="requestPasswordReset">Esqueceu a senha?</button>
              <ion-button type="submit" expand="block" class="submit" :disabled="isSubmitting">{{
                isSignup ? 'Criar minha conta' : 'Entrar na pelada'
              }}</ion-button>
            </form>

            <div class="divider"><span>ou continue com</span></div>
            <button
              type="button"
              class="google-button"
              @click="notify('O login com Google será habilitado após configurar o OAuth.')"
            >
              <svg viewBox="0 0 48 48" aria-hidden="true">
                <path
                  fill="#EA4335"
                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                />
                <path
                  fill="#4285F4"
                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.25 5.48-4.76 7.18l7.73 6C44.42 38.03 46.98 31.88 46.98 24.55z"
                />
                <path
                  fill="#FBBC05"
                  d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.2A23.92 23.92 0 0 0 0 24c0 3.87.93 7.51 2.56 10.78l7.97-6.19z"
                />
                <path
                  fill="#34A853"
                  d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                /></svg
              ><span>Continuar com Google</span>
            </button>
            <p class="footnote">
              Ao continuar, você concorda com os termos e a política de privacidade do Gira Pelada.
            </p>
          </div>
        </main>
      </div>
      <ion-toast
        :is-open="toastOpen"
        :message="toastMessage"
        :duration="3500"
        position="bottom"
        @didDismiss="toastOpen = false"
      />
    </ion-content>
  </ion-page>
</template>

<style scoped>
.auth-content {
  --background: #f5f7f2;
  --color: #19251d;
  --ion-color-primary: #17633a;
  --ion-color-primary-contrast: #fff;
  font-family: Inter, ui-sans-serif, system-ui, sans-serif;
}
.layout {
  min-height: 100%;
  display: grid;
  grid-template-columns: minmax(360px, 46%) 1fr;
}
.intro {
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 42px clamp(32px, 5vw, 84px);
  background: #17633a;
  color: #fff;
}
.brand,
.mobile-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 23px;
  font-weight: 800;
  letter-spacing: -0.6px;
}
.brand em,
.mobile-brand em {
  font-style: normal;
  color: #dbf27e;
}
.brand-mark {
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  border-radius: 12px;
  background: #dbf27e;
  color: #17633a;
  font-size: 23px;
}
.intro-copy {
  position: relative;
  z-index: 1;
  margin: auto 0;
}
.eyebrow {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1.5px;
  color: #a8d97d;
}
.intro h1 {
  font-size: clamp(42px, 5vw, 68px);
  line-height: 1.07;
  letter-spacing: -2.8px;
  margin: 20px 0;
}
.intro p {
  max-width: 490px;
  color: #d9eadb;
  font-size: 18px;
  line-height: 1.65;
}
.features {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 32px;
}
.features span {
  border: 1px solid #ffffff38;
  border-radius: 999px;
  padding: 8px 12px;
  font-size: 12px;
  color: #e9f3e8;
}
.field-lines {
  position: absolute;
  right: -180px;
  bottom: -220px;
  width: 550px;
  height: 550px;
  border: 2px solid #ffffff1d;
  border-radius: 50%;
  transform: rotate(-30deg);
}
.field-lines:before,
.field-lines:after {
  content: '';
  position: absolute;
  border: 2px solid #ffffff1d;
}
.field-lines:before {
  left: 50%;
  height: 100%;
}
.field-lines:after {
  inset: 100px;
  border-radius: 50%;
}
.center-circle {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 70px;
  height: 70px;
  border: 2px solid #ffffff1d;
  border-radius: 50%;
  transform: translate(-50%, -50%);
}
.form-side {
  display: grid;
  place-items: center;
  padding: 48px 24px;
}
.form-shell {
  width: min(430px, 100%);
}
.mobile-brand {
  display: none;
  color: #19251d;
  margin-bottom: 36px;
}
.mobile-brand em {
  color: #17633a;
}
.form-shell > .eyebrow {
  color: #17633a;
}
.form-shell h2 {
  font-size: clamp(30px, 4vw, 40px);
  letter-spacing: -1.5px;
  margin: 10px 0 5px;
}
.description {
  color: #68766c;
  margin: 0 0 26px;
}
.mode-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  padding: 4px;
  background: #e9ede6;
  border-radius: 12px;
  margin-bottom: 25px;
}
.mode-tabs button {
  border: 0;
  background: transparent;
  border-radius: 9px;
  padding: 11px;
  color: #68766c;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}
.mode-tabs button.active {
  background: #fff;
  color: #17633a;
  box-shadow: 0 2px 8px #162d170d;
}
.field {
  margin-bottom: 15px;
}
.field label {
  display: block;
  font-size: 13px;
  font-weight: 700;
  margin-bottom: 7px;
}
.field ion-input {
  --background: #fff;
  --border-color: #dce5d9;
  --border-radius: 10px;
  --padding-start: 14px;
  --padding-end: 14px;
  min-height: 48px;
}
.password-field {
  position: relative;
}
.password-field ion-input {
  --padding-end: 50px;
}
.show-password {
  position: absolute;
  right: 9px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 2;
  border: 0;
  background: transparent;
  color: #68766c;
  padding: 9px;
  font-size: 19px;
  cursor: pointer;
}
.forgot {
  display: block;
  margin: -3px 0 18px auto;
  border: 0;
  background: transparent;
  color: #17633a;
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}
.submit {
  --border-radius: 10px;
  height: 48px;
  margin: 17px 0 0;
  font-weight: 750;
  text-transform: none;
  letter-spacing: 0;
}
.divider {
  display: flex;
  align-items: center;
  gap: 13px;
  margin: 24px 0;
  color: #89958b;
  font-size: 12px;
}
.divider:before,
.divider:after {
  content: '';
  height: 1px;
  flex: 1;
  background: #dce5d9;
}
.google-button {
  width: 100%;
  min-height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  background: #fff;
  border: 1px solid #dce5d9;
  border-radius: 10px;
  color: #19251d;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}
.google-button:hover {
  background: #f8faf6;
}
.google-button svg {
  width: 20px;
  height: 20px;
}
.footnote {
  margin: 24px auto 0;
  max-width: 350px;
  text-align: center;
  color: #829084;
  font-size: 11px;
  line-height: 1.5;
}
@media (max-width: 800px) {
  .layout {
    display: block;
  }
  .intro {
    display: none;
  }
  .form-side {
    min-height: 100vh;
    padding: 32px 20px;
  }
  .mobile-brand {
    display: flex;
  }
}
@media (max-width: 380px) {
  .form-side {
    padding: 24px 16px;
  }
  .form-shell h2 {
    font-size: 30px;
  }
}
</style>
