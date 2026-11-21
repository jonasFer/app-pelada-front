export interface PeladaMock {
  id: string;
  name: string;
  role: string;
  next: {
    day: string;
    time: string;
    place: string;
    confirmed: number;
    capacity: number;
  };
  last: {
    day: string;
    matchCount: number;
    goalCount: number;
    highlight: string;
    score: string;
  };
  monthlyFeePending: boolean;
}

export const peladasMock: PeladaMock[] = [
  {
    id: 'central',
    name: 'Pelada Central F.C.',
    role: 'Administrador',
    next: {
      day: 'Próximo sábado',
      time: '16h às 18h',
      place: 'Arena Central · Recife',
      confirmed: 14,
      capacity: 18,
    },
    last: {
      day: 'Sábado passado',
      matchCount: 8,
      goalCount: 19,
      highlight: 'Fernandes · 5 gols',
      score: '3 × 2',
    },
    monthlyFeePending: true,
  },
  {
    id: 'praia',
    name: 'Pelada da Praia',
    role: 'Jogador',
    next: {
      day: 'Próxima quarta-feira',
      time: '19h às 21h',
      place: 'Quadra da Orla · Recife',
      confirmed: 9,
      capacity: 12,
    },
    last: {
      day: 'Quarta-feira passada',
      matchCount: 5,
      goalCount: 13,
      highlight: 'Rafa · 4 gols',
      score: '2 × 2',
    },
    monthlyFeePending: false,
  },
];
