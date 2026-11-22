import { describe, expect, test } from 'vitest';

import { formatScheduleTime, nextOccurrence } from '@/peladas/schedule';
import type { Schedule } from '@/peladas/types';

function schedule(weekday: Schedule['weekday'], start_time: string): Schedule {
  return { weekday, start_time, end_time: '21:00', place: 'Quadra da Orla' };
}

describe('formatScheduleTime', () => {
  test('não inclui o local, só dia e horário', () => {
    expect(formatScheduleTime(schedule('THU', '19:00'))).toBe('Toda quinta-feira, 19:00 às 21:00');
  });
});

describe('nextOccurrence', () => {
  test('retorna hoje quando o horário ainda não passou', () => {
    // Quinta-feira, 2026-11-19, 10:00
    const from = new Date(2026, 10, 19, 10, 0);
    const result = nextOccurrence(schedule('THU', '19:00'), from);

    expect(result.toDateString()).toBe(from.toDateString());
    expect(result.getHours()).toBe(19);
    expect(result.getMinutes()).toBe(0);
  });

  test('pula para a semana seguinte quando o horário de hoje já passou', () => {
    // Quinta-feira, 2026-11-19, 20:00 (depois das 19:00)
    const from = new Date(2026, 10, 19, 20, 0);
    const result = nextOccurrence(schedule('THU', '19:00'), from);

    expect(result.toDateString()).toBe(new Date(2026, 10, 26, 19, 0).toDateString());
  });

  test('calcula o próximo dia da semana a partir de um dia diferente', () => {
    // Terça-feira, 2026-11-17
    const from = new Date(2026, 10, 17, 8, 0);
    const result = nextOccurrence(schedule('THU', '19:00'), from);

    expect(result.toDateString()).toBe(new Date(2026, 10, 19, 19, 0).toDateString());
  });
});
