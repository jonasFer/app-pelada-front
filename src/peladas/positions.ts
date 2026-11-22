export const PREFERRED_POSITIONS = [
  'Goleiro',
  'Zagueiro',
  'Lateral Direito',
  'Lateral Esquerdo',
  'Volante',
  'Meia',
  'Atacante',
  'Qualquer posição',
] as const;

export type PreferredPosition = (typeof PREFERRED_POSITIONS)[number];
