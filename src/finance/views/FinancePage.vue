<script setup lang="ts">
import { computed, ref } from 'vue';
import { IonAlert, IonCard, IonCardContent, IonSpinner, IonToast, onIonViewWillEnter } from '@ionic/vue';

import AppShell from '../../shared/components/AppShell.vue';
import { changeAmount, createManualCharge, generateMonthly, getFinanceOverview, setMonthlyFee, setPaid } from '../api';
import type { PaymentRow } from '../api';
import { listMembers } from '../../peladas/api';
import type { Member } from '../../peladas/types';

const today = new Date();
const year = today.getFullYear();
const month = String(today.getMonth() + 1).padStart(2, '0');
const startDate = ref(`${year}-${month}-01`);
const endDate = ref(`${year}-${month}-${String(new Date(year, today.getMonth() + 1, 0).getDate()).padStart(2, '0')}`);
const payments = ref<PaymentRow[]>([]);
const loading = ref(false);
const toastMessage = ref('');
const updatingPaymentId = ref<string | null>(null);
const paymentToReopen = ref<PaymentRow | null>(null);
const editingPayment = ref<PaymentRow | null>(null);
const editedAmount = ref('');
const peladas = ref<{ id: string; name: string; monthly_fee_cents: number }[]>([]);
const selectedPeladaId = ref('');
const members = ref<Member[]>([]);
const selectedMemberId = ref('');
const monthlyAmount = ref('');
const manualAmount = ref('');
const manualDate = ref(new Date().toLocaleDateString('en-CA'));
const activeForm = ref<'monthly' | 'manual' | null>(null);
const savingForm = ref(false);

const total = computed(() => payments.value.reduce((sum, payment) => sum + payment.amount_cents, 0));
const paid = computed(() =>
  payments.value.filter((payment) => payment.status === 'PAID').reduce((sum, payment) => sum + payment.amount_cents, 0),
);
const money = (cents: number) => (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

async function loadPayments() {
  if (!startDate.value || !endDate.value || startDate.value > endDate.value) {
    toastMessage.value = 'Informe um período válido.';
    return;
  }
  loading.value = true;
  try {
    const overview = await getFinanceOverview(startDate.value, endDate.value);
    payments.value = overview.payments;
    peladas.value = overview.peladas ?? [];
    if (!peladas.value.some((pelada) => pelada.id === selectedPeladaId.value)) {
      selectedPeladaId.value = peladas.value[0]?.id ?? '';
    }
  } catch {
    toastMessage.value = 'Não foi possível carregar os pagamentos.';
  } finally {
    loading.value = false;
  }
}

const selectedPelada = computed(() => peladas.value.find((pelada) => pelada.id === selectedPeladaId.value));

async function openForm(form: 'monthly' | 'manual') {
  activeForm.value = activeForm.value === form ? null : form;
  if (activeForm.value === 'monthly') monthlyAmount.value = selectedPelada.value ? String(selectedPelada.value.monthly_fee_cents / 100) : '';
  if (activeForm.value === 'manual') await loadMembers();
}

async function loadMembers() {
  members.value = [];
  selectedMemberId.value = '';
  if (!selectedPeladaId.value) return;
  try {
    members.value = (await listMembers(selectedPeladaId.value)).filter((member) => member.status === 'ACTIVE');
    selectedMemberId.value = members.value[0]?.id ?? '';
  } catch {
    toastMessage.value = 'Não foi possível carregar os jogadores.';
  }
}

function toCents(value: string): number | null {
  const normalized = value.trim().replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null;
  const cents = Math.round(Number(normalized) * 100);
  return Number.isSafeInteger(cents) && cents <= 2147483647 ? cents : null;
}

async function saveMonthly() {
  const cents = toCents(monthlyAmount.value);
  if (!selectedPeladaId.value || cents === null || cents <= 0) {
    toastMessage.value = 'Informe uma pelada e um valor mensal maior que zero.';
    return;
  }
  savingForm.value = true;
  try {
    await setMonthlyFee(selectedPeladaId.value, cents);
    await generateMonthly(selectedPeladaId.value, new Date().toLocaleDateString('en-CA').slice(0, 7));
    activeForm.value = null;
    await loadPayments();
    toastMessage.value = 'Mensalidades geradas para os membros mensalistas ativos.';
  } catch {
    toastMessage.value = 'Não foi possível gerar as mensalidades.';
  } finally {
    savingForm.value = false;
  }
}

async function saveManual() {
  const cents = toCents(manualAmount.value);
  if (!selectedPeladaId.value || !selectedMemberId.value || cents === null || cents <= 0 || !manualDate.value) {
    toastMessage.value = 'Informe pelada, jogador, data e valor maior que zero.';
    return;
  }
  savingForm.value = true;
  try {
    await createManualCharge(selectedPeladaId.value, selectedMemberId.value, cents, manualDate.value);
    activeForm.value = null;
    manualAmount.value = '';
    await loadPayments();
    toastMessage.value = 'Pagamento manual criado como pendente.';
  } catch {
    toastMessage.value = 'Não foi possível criar o pagamento manual.';
  } finally {
    savingForm.value = false;
  }
}

function editPayment(payment: PaymentRow) {
  editingPayment.value = payment;
  editedAmount.value = String(payment.amount_cents / 100);
}

async function saveAmount() {
  const payment = editingPayment.value;
  const cents = toCents(editedAmount.value);
  if (!payment || cents === null || cents < 0) {
    toastMessage.value = 'Informe um valor válido.';
    return;
  }
  updatingPaymentId.value = payment.id;
  try {
    const updated = await changeAmount(payment.id, cents);
    payments.value = payments.value.map((row) => row.id === payment.id ? { ...row, amount_cents: updated.amount_cents } : row);
    editingPayment.value = null;
    toastMessage.value = 'Valor atualizado.';
  } catch {
    toastMessage.value = 'Não foi possível alterar o valor. Confirme que a cobrança ainda está pendente.';
  } finally {
    updatingPaymentId.value = null;
  }
}

async function updatePayment(payment: PaymentRow, paid: boolean) {
  if (updatingPaymentId.value) return;
  updatingPaymentId.value = payment.id;
  try {
    const updated = await setPaid(payment.id, paid);
    payments.value = payments.value.map((row) =>
      row.id === payment.id
        ? { ...row, paid_at: updated.paid_at, status: updated.paid_at ? 'PAID' : 'PENDING' }
        : row,
    );
    toastMessage.value = paid ? 'Pagamento marcado como pago.' : 'Pagamento voltou para pendente.';
  } catch {
    toastMessage.value = 'Não foi possível atualizar o pagamento.';
  } finally {
    updatingPaymentId.value = null;
  }
}

function confirmReopen(payment: PaymentRow) {
  paymentToReopen.value = payment;
}

function reopenPayment() {
  const payment = paymentToReopen.value;
  paymentToReopen.value = null;
  if (payment) void updatePayment(payment, false);
}

onIonViewWillEnter(loadPayments);
</script>

<template>
  <app-shell>
    <header class="page-heading">
      <div>
        <span class="eyebrow">FINANCEIRO</span>
        <h1>Pagamentos</h1>
        <p>Acompanhe os pagamentos pendentes e pagos das peladas que você administra.</p>
      </div>
    </header>

    <div class="period-filter">
      <label>Data inicial <input v-model="startDate" type="date" /></label>
      <label>Data final <input v-model="endDate" type="date" /></label>
      <button class="primary-action" type="button" :disabled="loading" @click="loadPayments">Filtrar pagamentos</button>
    </div>

    <div class="finance-actions">
      <label>Pelada
        <select v-model="selectedPeladaId" @change="activeForm === 'manual' ? loadMembers() : undefined">
          <option v-for="pelada in peladas" :key="pelada.id" :value="pelada.id">{{ pelada.name }}</option>
        </select>
      </label>
      <button type="button" :disabled="!selectedPeladaId" @click="openForm('monthly')">Gerar mensalidades</button>
      <button type="button" :disabled="!selectedPeladaId" @click="openForm('manual')">Pagamento manual</button>
    </div>

    <form v-if="activeForm === 'monthly'" class="finance-form" @submit.prevent="saveMonthly">
      <h2>Gerar mensalidades do mês atual</h2>
      <label>Valor por mensalista (R$) <input v-model="monthlyAmount" inputmode="decimal" required /></label>
      <p>Somente membros ativos marcados como mensalistas recebem cobrança. Valores de cobranças já geradas são preservados.</p>
      <button class="primary-action" type="submit" :disabled="savingForm">{{ savingForm ? 'Gerando...' : 'Gerar mensalidades' }}</button>
    </form>

    <form v-if="activeForm === 'manual'" class="finance-form" @submit.prevent="saveManual">
      <h2>Novo pagamento manual</h2>
      <label>Jogador
        <select v-model="selectedMemberId" required>
          <option v-for="member in members" :key="member.id" :value="member.id">{{ member.name }}</option>
        </select>
      </label>
      <label>Data <input v-model="manualDate" type="date" required /></label>
      <label>Valor (R$) <input v-model="manualAmount" inputmode="decimal" required /></label>
      <button class="primary-action" type="submit" :disabled="savingForm || !selectedMemberId">{{ savingForm ? 'Salvando...' : 'Criar pagamento pendente' }}</button>
    </form>

    <ion-spinner v-if="loading" />
    <template v-else>
      <div class="finance-totals">
        <div>
          <span>Total</span><strong>{{ money(total) }}</strong>
        </div>
        <div>
          <span>Pago</span><strong>{{ money(paid) }}</strong>
        </div>
        <div>
          <span>Pendente</span><strong>{{ money(total - paid) }}</strong>
        </div>
      </div>

      <ion-card class="feature-card">
        <ion-card-content>
          <div class="section-kicker">PAGAMENTOS NO PERÍODO</div>
          <h2>Todos os pagamentos</h2>
          <p v-if="payments.length === 0" class="empty-state">Nenhum pagamento encontrado para este período.</p>
          <div v-else class="table-scroll">
            <table class="payments-table">
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Pelada</th>
                  <th>Jogador</th>
                  <th>Tipo</th>
                  <th>Valor</th>
                  <th>Situação</th>
                  <th>Ação</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="payment in payments" :key="payment.id">
                  <td>{{ payment.reference_date.split('-').reverse().join('/') }}</td>
                  <td>{{ payment.pelada_name }}</td>
                  <td>{{ payment.member_name }}</td>
                  <td>{{ payment.kind === 'MONTHLY' ? 'Mensalidade' : payment.kind === 'MANUAL' ? 'Manual' : 'Rateio da rodada' }}</td>
                  <td>{{ money(payment.amount_cents) }}</td>
                  <td>
                    <span class="payment-status" :class="payment.status.toLowerCase()">{{
                      payment.status === 'PAID' ? 'Pago' : 'Pendente'
                    }}</span>
                  </td>
                  <td>
                    <button v-if="payment.status === 'PENDING'" class="payment-action" type="button" :disabled="!!updatingPaymentId" @click="editPayment(payment)">Editar valor</button>
                    <button
                      class="payment-action"
                      type="button"
                      :disabled="!!updatingPaymentId"
                      @click="payment.status === 'PAID' ? confirmReopen(payment) : updatePayment(payment, true)"
                    >
                      {{ updatingPaymentId === payment.id ? 'Salvando...' : payment.status === 'PAID' ? 'Voltar a pendente' : 'Marcar como pago' }}
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </ion-card-content>
      </ion-card>
    </template>

    <template #overlays>
      <ion-alert
        :is-open="!!editingPayment"
        header="Editar valor pendente"
        :inputs="[{ name: 'amount', type: 'number', min: 0, value: editedAmount, placeholder: 'Valor em reais' }]"
        :buttons="[
          { text: 'Cancelar', role: 'cancel' },
          { text: 'Salvar', role: 'confirm', handler: (data: { amount: string }) => { editedAmount = String(data.amount); void saveAmount(); } },
        ]"
        @did-dismiss="editingPayment = null"
      />
      <ion-alert
        :is-open="!!paymentToReopen"
        header="Voltar a pendente?"
        :message="`O pagamento de ${paymentToReopen?.member_name ?? 'este jogador'} será marcado como pendente.`"
        :buttons="[
          { text: 'Cancelar', role: 'cancel' },
          { text: 'Confirmar', role: 'confirm', handler: reopenPayment },
        ]"
        @did-dismiss="paymentToReopen = null"
      />
      <ion-toast :is-open="!!toastMessage" :message="toastMessage" :duration="3500" @did-dismiss="toastMessage = ''" />
    </template>
  </app-shell>
</template>

<style scoped>
.period-filter {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin: 24px 0;
}
.period-filter label,
.finance-actions label,
.finance-form label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
}
.period-filter input,
.finance-actions select,
.finance-form input,
.finance-form select {
  min-width: 170px;
  padding: 10px;
  border: 1px solid #d5ddd4;
  border-radius: 8px;
  background: #fff;
  color: #19251d;
}
.primary-action,
.finance-actions button,
.finance-form button {
  align-self: end;
  padding: 10px 14px;
  border: 1px solid #277044;
  border-radius: 8px;
  background: #fff;
  color: #17633a;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}
.primary-action,
.finance-form .primary-action {
  background: #17633a;
  color: #fff;
}
.finance-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: end;
  margin-bottom: 20px;
}
.finance-form {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  gap: 12px;
  padding: 18px;
  margin-bottom: 20px;
  border: 1px solid #e1e7df;
  border-radius: 10px;
  background: #fff;
}
.finance-form h2,
.finance-form p {
  flex-basis: 100%;
  margin: 0;
}
.finance-form h2 { font-size: 18px; }
.finance-form p { color: #68766c; font-size: 13px; }
button:disabled { opacity: 0.55; cursor: not-allowed; }
.finance-totals {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 20px;
}
.finance-totals div {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 16px;
  border: 1px solid #e1e7df;
  border-radius: 10px;
  background: #fff;
}
.finance-totals span {
  font-size: 12px;
  color: #68766c;
}
.finance-totals strong {
  font-size: 20px;
}
ion-card {
  margin: 0;
}
ion-card-content h2 {
  margin: 7px 0 16px;
}
.empty-state {
  color: #68766c;
}
.table-scroll {
  overflow-x: auto;
}
.payments-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  white-space: nowrap;
}
.payments-table th,
.payments-table td {
  padding: 13px 14px;
  border-bottom: 1px solid #e1e7df;
}
.payments-table th {
  color: #68766c;
  font-size: 12px;
}
.payment-status {
  display: inline-block;
  padding: 5px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
}
.payment-status.paid {
  color: #17633a;
  background: #e2f3e7;
}
.payment-status.pending {
  color: #94600a;
  background: #fff1ce;
}
.payment-action {
  margin-right: 6px;
  padding: 7px 11px;
  border: 1px solid #277044;
  border-radius: 8px;
  background: #fff;
  color: #17633a;
  font: inherit;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}
.payment-action:disabled {
  opacity: 0.55;
  cursor: wait;
}
@media (max-width: 650px) {
  .finance-totals {
    grid-template-columns: 1fr;
  }
}
</style>
