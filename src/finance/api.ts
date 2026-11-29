import { getJson, patchJson, postJson, putJson } from '../shared/http';

export interface PaymentRow {
  id: string;
  pelada_id: string;
  pelada_name: string;
  member_id: string;
  member_name: string;
  kind: 'MONTHLY' | 'ROUND' | 'MANUAL';
  reference_date: string;
  amount_cents: number;
  paid_at: string | null;
  status: 'PENDING' | 'PAID';
}

export interface FinanceOverview {
  start_date: string;
  end_date: string;
  payments: PaymentRow[];
  peladas: { id: string; name: string; monthly_fee_cents: number }[];
}

export const getFinanceAccess = (): Promise<{ has_admin_access: boolean }> =>
  getJson<{ has_admin_access: boolean }>('/api/financeiro/acesso');

export const getFinanceOverview = (startDate: string, endDate: string): Promise<FinanceOverview> =>
  getJson<FinanceOverview>(
    `/api/financeiro?start_date=${encodeURIComponent(startDate)}&end_date=${encodeURIComponent(endDate)}`,
  );

export interface Charge {
  id: string;
  kind: 'MONTHLY' | 'ROUND' | 'MANUAL';
  month: string | null;
  round_id: string | null;
  round_date: string | null;
  reference_date: string | null;
  member_id: string;
  member_name: string;
  amount_cents: number;
  paid_at: string | null;
}

export interface FinanceSummary {
  month: string;
  monthly_fee_cents: number;
  is_admin: boolean;
  charges: Charge[];
}

export const getFinance = (peladaId: string, month: string): Promise<FinanceSummary> =>
  getJson<FinanceSummary>(`/api/peladas/${peladaId}/financeiro?month=${encodeURIComponent(month)}`);

export const setMonthlyFee = (peladaId: string, amountCents: number): Promise<{ monthly_fee_cents: number }> =>
  putJson<{ monthly_fee_cents: number }>(`/api/peladas/${peladaId}/financeiro/mensalidade`, {
    amount_cents: amountCents,
  });

export const generateMonthly = (peladaId: string, month: string): Promise<{ charges: Charge[] }> =>
  postJson<{ charges: Charge[] }>(`/api/peladas/${peladaId}/financeiro/mensalidades/${month}/gerar`);

export const generateRound = (roundId: string, amountCents: number): Promise<{ charges: Charge[] }> =>
  postJson<{ charges: Charge[] }>(`/api/rodadas/${roundId}/financeiro/rateio`, { amount_cents: amountCents });

export const setPaid = (chargeId: string, paid: boolean): Promise<Charge> =>
  patchJson<Charge>(`/api/financeiro/cobrancas/${chargeId}/pagamento`, { paid });

export const changeAmount = (chargeId: string, amountCents: number): Promise<Charge> =>
  patchJson<Charge>(`/api/financeiro/cobrancas/${chargeId}/valor`, { amount_cents: amountCents });

export const createManualCharge = (
  peladaId: string,
  membershipId: string,
  amountCents: number,
  referenceDate: string,
): Promise<Charge> =>
  postJson<Charge>(`/api/peladas/${peladaId}/financeiro/cobrancas-manuais`, {
    membership_id: membershipId,
    amount_cents: amountCents,
    reference_date: referenceDate,
  });
