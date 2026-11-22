import type { Schedule, Weekday } from './types';

export const WEEKDAYS: Weekday[] = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

const WEEKDAY_LABELS: Record<Weekday, string> = {
  MON: 'segunda-feira',
  TUE: 'terça-feira',
  WED: 'quarta-feira',
  THU: 'quinta-feira',
  FRI: 'sexta-feira',
  SAT: 'sábado',
  SUN: 'domingo',
};

export function weekdayLabel(weekday: Weekday): string {
  return WEEKDAY_LABELS[weekday];
}

export function formatSchedule(schedule: Schedule): string {
  return `Toda ${weekdayLabel(schedule.weekday)}, ${schedule.start_time} às ${schedule.end_time} · ${schedule.place}`;
}

/**
 * Dia e horário da recorrência, sem o local — usado onde o local precisa
 * ficar truncável separadamente (ex.: card com largura fixa).
 */
export function formatScheduleTime(schedule: Schedule): string {
  return `Toda ${weekdayLabel(schedule.weekday)}, ${schedule.start_time} às ${schedule.end_time}`;
}

const WEEKDAY_INDEX: Record<Weekday, number> = {
  SUN: 0,
  MON: 1,
  TUE: 2,
  WED: 3,
  THU: 4,
  FRI: 5,
  SAT: 6,
};

/**
 * Próxima data (incluindo hoje) em que o `schedule.weekday` ocorre, combinada
 * com `start_time`. Se hoje é o dia da semana mas o horário já passou, pula
 * para a semana seguinte.
 */
export function nextOccurrence(schedule: Schedule, from: Date = new Date()): Date {
  const [hours, minutes] = schedule.start_time.split(':').map(Number);

  const candidate = new Date(from);
  candidate.setHours(hours, minutes, 0, 0);

  let daysUntil = (WEEKDAY_INDEX[schedule.weekday] - from.getDay() + 7) % 7;
  if (daysUntil === 0 && candidate <= from) {
    daysUntil = 7;
  }
  candidate.setDate(candidate.getDate() + daysUntil);

  return candidate;
}
