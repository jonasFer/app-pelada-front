import type { Pelada } from './types';

export function buildInviteMessage(pelada: Pelada, appUrl: string): string {
  const link = new URL(`/convite/${encodeURIComponent(pelada.invite_code)}`, appUrl).toString();
  return (
    `Entra na pelada "${pelada.name}" no GiraPelada! ` + `Acesse ${link} ou use o código ${pelada.invite_code} no app.`
  );
}
