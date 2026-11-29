export function invitePath(code: string): string {
  return `/convite/${encodeURIComponent(code.trim().toUpperCase())}`;
}

export function safeInviteRedirect(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const match = /^\/convite\/([A-HJ-NP-Z2-9]{8})$/.exec(value);
  return match ? invitePath(match[1]!) : null;
}
