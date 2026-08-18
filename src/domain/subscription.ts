export const BILLING_CYCLES = ["weekly", "monthly", "quarterly", "yearly"] as const;
export type BillingCycle = (typeof BILLING_CYCLES)[number];

export const CATEGORIES = [
  "entertainment",
  "work",
  "health",
  "education",
  "finance",
  "other",
] as const;
export type Category = (typeof CATEGORIES)[number];

export const USAGE_LEVELS = ["often", "sometimes", "rarely"] as const;
export type UsageLevel = (typeof USAGE_LEVELS)[number];

export type Currency = "RUB" | "USD" | "EUR";

export type Subscription = {
  id: string;
  name: string;
  amount: number;
  billingCycle: BillingCycle;
  nextCharge: string;
  category: Category;
  usage: UsageLevel;
  reminderDays: number;
  active: boolean;
  createdAt: string;
};

export type SubscriptionDraft = Omit<
  Subscription,
  "id" | "active" | "createdAt"
>;

export type UserSettings = {
  currency: Currency;
  notificationsEnabled: boolean;
  onboardingComplete: boolean;
};

export const DEFAULT_SETTINGS: UserSettings = {
  currency: "RUB",
  notificationsEnabled: false,
  onboardingComplete: false,
};

const MONTHS_IN_CYCLE: Record<BillingCycle, number> = {
  weekly: 12 / 52,
  monthly: 1,
  quarterly: 3,
  yearly: 12,
};

export function monthlyEquivalent(
  amount: number,
  billingCycle: BillingCycle,
): number {
  if (!Number.isFinite(amount) || amount < 0) {
    return 0;
  }

  return amount / MONTHS_IN_CYCLE[billingCycle];
}

export function annualEquivalent(
  amount: number,
  billingCycle: BillingCycle,
): number {
  return monthlyEquivalent(amount, billingCycle) * 12;
}

export function parseLocalDate(value: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return new Date(Number.NaN);
  }

  const [, year, month, day] = match;
  const parsed = new Date(Number(year), Number(month) - 1, Number(day), 12);

  if (
    parsed.getFullYear() !== Number(year) ||
    parsed.getMonth() !== Number(month) - 1 ||
    parsed.getDate() !== Number(day)
  ) {
    return new Date(Number.NaN);
  }

  return parsed;
}

export function toLocalDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function daysUntil(value: string, from = new Date()): number {
  const date = parseLocalDate(value);
  if (Number.isNaN(date.getTime())) {
    return Number.POSITIVE_INFINITY;
  }

  const start = new Date(
    from.getFullYear(),
    from.getMonth(),
    from.getDate(),
    12,
  );
  return Math.ceil((date.getTime() - start.getTime()) / 86_400_000);
}

function addCycle(date: Date, cycle: BillingCycle): Date {
  if (cycle === "weekly") {
    const next = new Date(date);
    next.setDate(next.getDate() + 7);
    return next;
  }

  const months =
    cycle === "monthly" ? 1 : cycle === "quarterly" ? 3 : 12;
  const desiredDay = date.getDate();
  const next = new Date(
    date.getFullYear(),
    date.getMonth() + months,
    1,
    12,
  );
  const lastDayInTargetMonth = new Date(
    next.getFullYear(),
    next.getMonth() + 1,
    0,
    12,
  ).getDate();
  next.setDate(Math.min(desiredDay, lastDayInTargetMonth));
  return next;
}

export function rollChargeForward(
  value: string,
  cycle: BillingCycle,
  from = new Date(),
): string {
  let next = parseLocalDate(value);
  if (Number.isNaN(next.getTime())) {
    return toLocalDateString(from);
  }

  const today = new Date(
    from.getFullYear(),
    from.getMonth(),
    from.getDate(),
    12,
  );

  do {
    next = addCycle(next, cycle);
  } while (next < today);

  return toLocalDateString(next);
}

export function createSubscription(
  draft: SubscriptionDraft,
  now = new Date(),
): Subscription {
  return {
    ...draft,
    id: `${now.getTime()}-${Math.random().toString(36).slice(2, 9)}`,
    active: true,
    createdAt: now.toISOString(),
  };
}

export function monthlyTotal(subscriptions: Subscription[]): number {
  return subscriptions
    .filter((subscription) => subscription.active)
    .reduce(
      (total, subscription) =>
        total +
        monthlyEquivalent(subscription.amount, subscription.billingCycle),
      0,
    );
}

export function upcomingTotal(
  subscriptions: Subscription[],
  windowDays = 30,
  from = new Date(),
): number {
  return subscriptions
    .filter((subscription) => {
      const days = daysUntil(subscription.nextCharge, from);
      return subscription.active && days >= 0 && days <= windowDays;
    })
    .reduce((total, subscription) => total + subscription.amount, 0);
}

export function savingsCandidates(
  subscriptions: Subscription[],
): Subscription[] {
  return subscriptions
    .filter(
      (subscription) => subscription.active && subscription.usage === "rarely",
    )
    .sort(
      (left, right) =>
        monthlyEquivalent(right.amount, right.billingCycle) -
        monthlyEquivalent(left.amount, left.billingCycle),
    );
}
