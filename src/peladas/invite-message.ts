import type { Pelada } from './types';

export function buildInviteMessage(pelada: Pelada): string {
  return (
    `Entra na pelada "${pelada.name}" no GiraPelada! ` +
    `Use o código de convite ${pelada.invite_code} para se juntar.`
  );
}
