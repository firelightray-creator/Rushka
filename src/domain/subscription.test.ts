import { describe, expect, it } from "vitest";

import type { Subscription } from "./subscription";
import {
  annualEquivalent,
  daysUntil,
  monthlyEquivalent,
  monthlyTotal,
  parseLocalDate,
  rollChargeForward,
  savingsCandidates,
  upcomingTotal,
} from "./subscription";

function subscription(
  overrides: Partial<Subscription> = {},
): Subscription {
  return {
    id: "test-id",
    name: "Тест",
    amount: 1_200,
    billingCycle: "yearly",
    nextCharge: "2026-09-01",
    category: "other",
    usage: "often",
    reminderDays: 3,
    active: true,
    createdAt: "2026-08-01T00:00:00.000Z",
    ...overrides,
  };
}

describe("subscription calculations", () => {
  it("normalizes every billing cycle to a monthly amount", () => {
    expect(monthlyEquivalent(700, "weekly")).toBeCloseTo(3_033.33, 2);
    expect(monthlyEquivalent(900, "quarterly")).toBe(300);
    expect(monthlyEquivalent(1_200, "yearly")).toBe(100);
    expect(annualEquivalent(100, "monthly")).toBe(1_200);
  });

  it("does not include paused subscriptions in totals", () => {
    const items = [
      subscription(),
      subscription({
        id: "paused",
        amount: 999,
        billingCycle: "monthly",
        active: false,
      }),
    ];

    expect(monthlyTotal(items)).toBe(100);
  });

  it("only counts charges inside the requested window", () => {
    const now = new Date(2026, 7, 18, 8);
    const items = [
      subscription({ nextCharge: "2026-08-18", amount: 100 }),
      subscription({
        id: "inside",
        nextCharge: "2026-09-17",
        amount: 200,
      }),
      subscription({
        id: "outside",
        nextCharge: "2026-09-18",
        amount: 400,
      }),
    ];

    expect(upcomingTotal(items, 30, now)).toBe(300);
  });
});

describe("subscription dates", () => {
  it("parses real local dates and rejects impossible ones", () => {
    expect(parseLocalDate("2026-02-28").getDate()).toBe(28);
    expect(parseLocalDate("2026-02-30").getTime()).toBeNaN();
    expect(parseLocalDate("18.08.2026").getTime()).toBeNaN();
  });

  it("calculates calendar days without depending on time of day", () => {
    const now = new Date(2026, 7, 18, 23, 55);
    expect(daysUntil("2026-08-18", now)).toBe(0);
    expect(daysUntil("2026-08-19", now)).toBe(1);
  });

  it("rolls monthly charges forward and clamps month end", () => {
    const now = new Date(2026, 1, 1, 9);
    expect(rollChargeForward("2026-01-31", "monthly", now)).toBe(
      "2026-02-28",
    );
  });

  it("rolls old dates repeatedly until the next date is current", () => {
    const now = new Date(2026, 7, 18, 9);
    expect(rollChargeForward("2026-05-10", "monthly", now)).toBe(
      "2026-09-10",
    );
  });
});

describe("savings candidates", () => {
  it("returns active rarely-used subscriptions from costliest first", () => {
    const candidates = savingsCandidates([
      subscription({
        id: "small",
        amount: 100,
        billingCycle: "monthly",
        usage: "rarely",
      }),
      subscription({
        id: "large",
        amount: 2_400,
        billingCycle: "yearly",
        usage: "rarely",
      }),
      subscription({ id: "used", usage: "often" }),
      subscription({ id: "paused", usage: "rarely", active: false }),
    ]);

    expect(candidates.map((item) => item.id)).toEqual(["large", "small"]);
  });
});
