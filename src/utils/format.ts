import { WEEKDAYS_PLURAL } from '@/constants/hospital';

export const formatDate = (date: Date): string => date.toLocaleDateString('pt-BR');

/** aaaa-mm-dd no fuso local (formato usado pela API). */
export const toIsoDate = (date: Date): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export const getInitials = (name: string): string =>
  name.replace(/^Dra?\.\s/, '').split(' ').filter(Boolean).map((w) => w[0]).slice(0, 2).join('');

export const sanitize = (value: string): string => value.replace(/[<>"]/g, '').trim();
export const onlyDigits = (value: string): string => value.replace(/\D/g, '');
export const normalizeEmail = (value: string): string => value.trim().toLowerCase();

export const formatDocument = (digits: string): string =>
  digits.length === 11 ? digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4') : digits || '—';

export const formatWeekdays = (days: number[]): string => {
  const names = days.map((d) => WEEKDAYS_PLURAL[d]);
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} e ${names[names.length - 1]}` : names[0] ?? '';
};

export const monthTitle = (monthOffset: number): string => {
  const now = new Date();
  const month = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
  return month.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }).replace(' de ', ' / ');
};
