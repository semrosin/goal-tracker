import type { Locale } from './i18n';

export const createTimestamp = (): string => new Date().toISOString();

const dateFormatters: Record<Locale, Intl.DateTimeFormat> = {
  ru: new Intl.DateTimeFormat('ru-RU', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }),
  en: new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }),
};

export const formatDate = (iso: string, locale: Locale = 'ru'): string =>
  dateFormatters[locale].format(new Date(iso));

const monthFormatters: Record<Locale, Intl.DateTimeFormat> = {
  ru: new Intl.DateTimeFormat('ru-RU', { month: 'long', year: 'numeric' }),
  en: new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }),
};

export const formatMonth = (month: string, locale: Locale): string => {
  const date = new Date(0);
  date.setFullYear(Number(month.slice(0, 4)), Number(month.slice(5, 7)) - 1, 1);
  return monthFormatters[locale].format(date);
};
