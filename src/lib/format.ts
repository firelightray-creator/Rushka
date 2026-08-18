import type {
  BillingCycle,
  Category,
  Currency,
  UsageLevel,
} from "../domain/subscription";
import { daysUntil, parseLocalDate } from "../domain/subscription";

export const cycleLabels: Record<BillingCycle, string> = {
  weekly: "раз в неделю",
  monthly: "раз в месяц",
  quarterly: "раз в квартал",
  yearly: "раз в год",
};

export const shortCycleLabels: Record<BillingCycle, string> = {
  weekly: "Неделя",
  monthly: "Месяц",
  quarterly: "Квартал",
  yearly: "Год",
};

export const categoryLabels: Record<Category, string> = {
  entertainment: "Развлечения",
  work: "Работа",
  health: "Здоровье",
  education: "Обучение",
  finance: "Финансы",
  other: "Другое",
};

export const categoryEmoji: Record<Category, string> = {
  entertainment: "🎬",
  work: "💼",
  health: "🌿",
  education: "📚",
  finance: "💳",
  other: "✨",
};

export const usageLabels: Record<UsageLevel, string> = {
  often: "Часто",
  sometimes: "Иногда",
  rarely: "Почти не пользуюсь",
};

export function formatMoney(
  amount: number,
  currency: Currency,
  maximumFractionDigits = 0,
): string {
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency,
    maximumFractionDigits,
  }).format(amount);
}

export function formatChargeDate(value: string, now = new Date()): string {
  const days = daysUntil(value, now);

  if (days === 0) return "сегодня";
  if (days === 1) return "завтра";
  if (days > 1 && days <= 4) return `через ${days} дня`;
  if (days > 4 && days <= 14) return `через ${days} дней`;
  if (days < 0) return "дата прошла";

  const date = parseLocalDate(value);
  if (Number.isNaN(date.getTime())) return "укажите дату";

  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "short",
  })
    .format(date)
    .replace(".", "");
}

export function pluralizeSubscriptions(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod10 === 1 && mod100 !== 11) return `${count} подписка`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} подписки`;
  }
  return `${count} подписок`;
}
